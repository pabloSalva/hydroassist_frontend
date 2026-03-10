import React, { useState, useEffect, useCallback } from 'react';
import { 
  ThemeProvider, 
  CssBaseline, 
  Box, 
  Alert,
  Snackbar,
} from '@mui/material';
import { makeStyles } from 'tss-react/mui';
import Header from './components/Header';
import ChatPanel from './components/ChatPanel';
import MapPanel from './components/MapPanel';
import { createHydroTheme } from './theme/hydroTheme';
import { getSystemStatus } from './services/api';

// Interfaces para tipado TypeScript
interface SystemStatus {
  system_health: string;
  statistics: {
    available_shelters: number;
    total_shelters: number;
    active_emergencies: number;
  };
}

interface NotificationState {
  open: boolean;
  message: string;
  severity: 'info' | 'warning' | 'error' | 'success';
}

interface Location {
  lat: number;
  lng: number;
}

interface ChatMapSync {
  centerMap?: Location | null;
  highlightLocation?: Location | null;
  showLayer?: string | null;
  userLocation?: Location | null;
}

interface ChatResponse {
  geojson?: any[];
  type?: 'shelters' | 'risk_zones' | 'emergency_reports' | 'auto_search' | 'location_shared';
  center?: Location;
  search_type?: string;
  location?: Location;
}

interface GeoJSONFeature {
  type: string;
  properties: any;
  geometry: any;
}

interface MapData {
  shelters: GeoJSONFeature[];
  riskZones: GeoJSONFeature[];
  emergencyReports: GeoJSONFeature[];
  userLocation: Location | null;
}

const useStyles = makeStyles()((theme) => ({
  mainContainer: {
    height: '100vh', // Usar altura fija en lugar de minHeight
    backgroundColor: theme.custom.colors.backgroundLight,
    display: 'flex',
    flexDirection: 'column',
    overflow: 'hidden', // Prevenir scroll en el contenedor principal
  },
  contentContainer: {
    flex: 1,
    display: 'flex',
    overflow: 'hidden',
    minHeight: 0, // Permitir que flex funcione correctamente
    [theme.breakpoints.down('md')]: {
      flexDirection: 'column',
    },
  },
  chatPanel: {
    width: '40%',
    height: '100%', // Altura completa del contenedor
    [theme.breakpoints.down('md')]: {
      width: '100%',
      height: '50%',
    },
    borderRight: `1px solid ${theme.palette.divider}`,
    display: 'flex',
    flexDirection: 'column',
    overflow: 'hidden', // Prevenir overflow
  },
  mapPanel: {
    width: '60%',
    height: '100%', // Altura completa del contenedor
    [theme.breakpoints.down('md')]: {
      width: '100%',
      height: '50%',
    },
    position: 'relative',
    overflow: 'hidden', // Prevenir overflow
  },
}));

const App: React.FC = () => {
  // Estados de la aplicación
  const [systemStatus, setSystemStatus] = useState<SystemStatus | null>(null);
  const [alertLevel, setAlertLevel] = useState<string>('normal');
  const [userLocation, setUserLocation] = useState<Location | null>(null);
  const [mapData, setMapData] = useState<MapData>({
    shelters: [],
    riskZones: [],
    emergencyReports: [],
    userLocation: null
  });
  const [chatMapSync, setChatMapSync] = useState<ChatMapSync>({});
  const [notification, setNotification] = useState<NotificationState>({
    open: false,
    message: '',
    severity: 'info'
  });

  // Función para mostrar notificaciones
  const showNotification = (message: string, severity: string = 'info') => {
    setNotification({ 
      open: true, 
      message, 
      severity: severity as NotificationState['severity']
    });
  };

  // Cargar estado del sistema
  const loadSystemStatus = useCallback(async () => {
    try {
      const status = await getSystemStatus();
      setSystemStatus(status);
      setAlertLevel(status.system_health);
    } catch (error) {
      console.error('Error loading system status:', error);
      showNotification('Error al cargar el estado del sistema', 'error');
    }
  }, []);

  useEffect(() => {
    // Cargar estado del sistema al iniciar
    loadSystemStatus();
    
    // Actualizar cada 5 minutos
    const interval = setInterval(loadSystemStatus, 5 * 60 * 1000);
    
    return () => clearInterval(interval);
  }, [loadSystemStatus]);

  // Manejar cierre de notificaciones
  const handleCloseNotification = () => {
    setNotification({ ...notification, open: false });
  };

  // Manejar respuestas del chat
  const handleChatResponse = (response: ChatResponse) => {
    // Procesar respuesta del chatbot y actualizar mapa si es necesario
    if (response.geojson) {
      if (response.type === 'shelters') {
        setMapData(prev => ({ ...prev, shelters: response.geojson || [] }));
      } else if (response.type === 'risk_zones') {
        setMapData(prev => ({ ...prev, riskZones: response.geojson || [] }));
      } else if (response.type === 'emergency_reports') {
        setMapData(prev => ({ ...prev, emergencyReports: response.geojson || [] }));
      }
    }

    // Centrar mapa si hay coordenadas
    if (response.center) {
      setChatMapSync(prev => ({
        ...prev,
        centerMap: response.center,
        highlightLocation: response.center,
        showLayer: response.type
      }));
    }
    
    // Manejar ubicación compartida
    if (response.type === 'location_shared' && response.location) {
      setUserLocation(response.location);
      setMapData(prev => ({ ...prev, userLocation: response.location || null }));
      setChatMapSync(prev => ({
        ...prev,
        centerMap: response.location,
        userLocation: response.location
      }));
    }
  };

  // Manejar compartir ubicación desde el mapa
  // Manejar click en el mapa (exploración pasiva, NO envía al chat)
  const handleLocationShare = (location: Location) => {
    setUserLocation(location);
    setMapData(prev => ({ ...prev, userLocation: location }));
    // NO se actualiza chatMapSync.userLocation aquí para evitar que
    // cada click en el mapa dispare un mensaje automático al chat.
    // Solo el botón "Compartir ubicación" del ChatPanel (vía handleChatResponse
    // con type 'location_shared') activa el envío al chat.
  };

  // Función wrapper para actualizar datos del mapa
  // Soporta tanto objetos directos como function updaters (prev => newState)
  const handleMapUpdate = (dataOrUpdater: MapData | ((prev: MapData) => MapData)) => {
    setMapData(dataOrUpdater as any);
  };

  const theme = createHydroTheme(alertLevel);

  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <AppContent 
        systemStatus={systemStatus}
        alertLevel={alertLevel}
        userLocation={userLocation}
        mapData={mapData}
        chatMapSync={chatMapSync}
        notification={notification}
        onChatResponse={handleChatResponse}
        onLocationShare={handleLocationShare}
        onMapUpdate={handleMapUpdate}
        onCloseNotification={handleCloseNotification}
        onNotification={showNotification}
      />
    </ThemeProvider>
  );
};

// Componente separado que usa el tema
interface AppContentProps {
  systemStatus: SystemStatus | null;
  alertLevel: string;
  userLocation: Location | null;
  mapData: MapData;
  chatMapSync: ChatMapSync;
  notification: NotificationState;
  onChatResponse: (response: ChatResponse) => void;
  onLocationShare: (location: Location) => void;
  onMapUpdate: (data: any) => void;
  onCloseNotification: () => void;
  onNotification: (message: string, severity?: string) => void;
}

const AppContent: React.FC<AppContentProps> = ({
  systemStatus,
  alertLevel,
  userLocation,
  mapData,
  chatMapSync,
  notification,
  onChatResponse,
  onLocationShare,
  onMapUpdate,
  onCloseNotification,
  onNotification,
}) => {
  const { classes } = useStyles();

  return (
    <Box className={classes.mainContainer}>
      {/* Header con información del sistema */}
      <Header
        systemStatus={systemStatus || undefined}
        alertLevel={alertLevel}
      />

      {/* Área principal dividida: Chat + Mapa */}
      <Box className={classes.contentContainer}>
        {/* Panel de Chat */}
        <Box className={classes.chatPanel}>
          <ChatPanel 
            onResponse={onChatResponse}
            userLocation={userLocation}
            systemStatus={systemStatus || undefined}
            onNotification={onNotification}
            chatMapSync={chatMapSync}
          />
        </Box>

        {/* Panel de Mapa */}
        <Box className={classes.mapPanel}>
          <MapPanel
            mapData={mapData}
            onLocationShare={onLocationShare}
            onNotification={onNotification}
            chatMapSync={chatMapSync}
            onMapUpdate={onMapUpdate}
          />
        </Box>
      </Box>

      {/* Sistema de notificaciones */}
      <Snackbar
        open={notification.open}
        autoHideDuration={6000}
        onClose={onCloseNotification}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
      >
        <Alert 
          onClose={onCloseNotification} 
          severity={notification.severity}
          variant="filled"
        >
          {notification.message}
        </Alert>
      </Snackbar>
    </Box>
  );
};

export default App;