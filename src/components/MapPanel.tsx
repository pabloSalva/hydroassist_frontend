import React, { useState, useEffect, useRef } from 'react';
import { MapContainer, TileLayer, Marker, Popup, Polygon, useMap } from 'react-leaflet';
import { 
  Box, 
  Paper, 
  Typography, 
  Switch,
  FormControlLabel,
  Chip,
  Tooltip,
  Fab,
  Card,
  CardContent,
  useTheme,
} from '@mui/material';
import {
  Home as ShelterIcon,
  Warning as WarningIcon,
  Report as ReportIcon,
  MyLocation as MyLocationIcon,
  Info as InfoIcon,
} from '@mui/icons-material';
import { makeStyles } from 'tss-react/mui';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { 
  getCurrentLocation,
  getShelters,
  getRiskZones,
  getWatersheds,
  getNearbyLocations,
} from '../services/api';

// Fix para los iconos de Leaflet
(L.Icon.Default as any)._getIconUrl = undefined;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: '/leaflet/images/marker-icon-2x.png',
  iconUrl: '/leaflet/images/marker-icon.png',
  shadowUrl: '/leaflet/images/marker-shadow.png',
});

const useStyles = makeStyles()((theme) => ({
  mapContainer: {
    position: 'relative',
    height: '100%',
    width: '100%',
    backgroundColor: theme.custom.colors.backgroundLight,
  },
  controlsContainer: {
    position: 'absolute',
    bottom: 24,
    right: 24,
    zIndex: 1000,
    display: 'flex',
    flexDirection: 'column',
    gap: theme.spacing(1),
  },
  locationButton: {
    backgroundColor: theme.custom.colors.waterBlue,
    color: 'white',
    boxShadow: '0 4px 16px rgba(30, 136, 229, 0.3)',
    '&:hover': {
      backgroundColor: '#1565C0',
      transform: 'scale(1.05)',
      boxShadow: '0 6px 20px rgba(30, 136, 229, 0.4)',
    },
    transition: 'all 0.2s ease',
  },
  infoButton: {
    backgroundColor: 'white',
    color: theme.custom.colors.waterBlue,
    boxShadow: '0 2px 12px rgba(0,0,0,0.1)',
    '&:hover': {
      backgroundColor: '#F5F5F5',
      transform: 'scale(1.05)',
    },
  },
  infoPanel: {
    position: 'absolute',
    top: 20,
    right: 20,
    zIndex: 1000,
    maxWidth: 320,
    maxHeight: '60%',
    overflow: 'auto',
    backgroundColor: 'white',
    borderRadius: 16,
    boxShadow: '0 4px 24px rgba(0,0,0,0.12)',
  },
  infoPanelHeader: {
    padding: theme.spacing(2, 2, 1, 2),
    backgroundColor: theme.custom.colors.waterBlue,
    color: 'white',
    borderRadius: '16px 16px 0 0',
  },
  infoPanelContent: {
    padding: theme.spacing(2),
  },
  layerControl: {
    marginBottom: theme.spacing(1),
    '& .MuiFormControlLabel-label': {
      fontSize: '0.875rem',
      fontWeight: 500,
    },
  },
  layerIcon: {
    marginRight: theme.spacing(0.5),
    fontSize: '1rem',
  },
  legendContainer: {
    position: 'absolute',
    bottom: 24,
    left: 24,
    zIndex: 1000,
    backgroundColor: 'white',
    borderRadius: 12,
    padding: theme.spacing(1.5),
    boxShadow: '0 2px 12px rgba(0,0,0,0.1)',
    minWidth: 200,
  },
  legendTitle: {
    fontSize: '0.875rem',
    fontWeight: 600,
    color: theme.custom.colors.textPrimary,
    marginBottom: theme.spacing(1),
  },
  legendItem: {
    display: 'flex',
    alignItems: 'center',
    gap: theme.spacing(1),
    marginBottom: theme.spacing(0.5),
    fontSize: '0.75rem',
    color: theme.custom.colors.textSecondary,
  },
  legendIcon: {
    width: 16,
    height: 16,
    borderRadius: '50%',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontSize: '0.7rem',
  },
  popupCard: {
    minWidth: 220,
    maxWidth: 280,
  },
  popupHeader: {
    display: 'flex',
    alignItems: 'center',
    gap: theme.spacing(1),
    marginBottom: theme.spacing(1),
  },
  popupTitle: {
    fontWeight: 600,
    fontSize: '1rem',
    color: theme.custom.colors.textPrimary,
  },
  popupContent: {
    '& > *': {
      marginBottom: theme.spacing(0.5),
    },
  },
  availableChip: {
    backgroundColor: theme.custom.colors.hopeGreen,
    color: 'white',
    fontWeight: 500,
  },
  unavailableChip: {
    backgroundColor: theme.palette.error.main,
    color: 'white',
    fontWeight: 500,
  },
  emergencyChip: {
    backgroundColor: theme.custom.colors.alertOrange,
    color: 'white',
    fontWeight: 500,
  },
}));

// Iconos personalizados mejorados
const createCustomIcon = (color: string, emoji: string, size: number = 32) => {
  return L.divIcon({
    html: `<div style="
      background: linear-gradient(135deg, ${color} 0%, ${color}CC 100%);
      width: ${size}px;
      height: ${size}px;
      border-radius: 50%;
      display: flex;
      align-items: center;
      justify-content: center;
      border: 3px solid white;
      box-shadow: 0 4px 12px rgba(0,0,0,0.2);
      font-size: ${size * 0.5}px;
    ">${emoji}</div>`,
    className: 'custom-marker',
    iconSize: [size, size],
    iconAnchor: [size / 2, size / 2],
  });
};

const shelterIcon = createCustomIcon('#43A047', '🏠');
const emergencyIcon = createCustomIcon('#F44336', '🚨');
const userIcon = createCustomIcon('#1E88E5', '📍', 28);

// Componente para centrar el mapa
const MapCenter: React.FC<{ center: { lat: number; lng: number } }> = ({ center }) => {
  const map = useMap();
  const prevCenterRef = useRef(center);
  
  useEffect(() => {
    // Solo centrar si el centro cambió significativamente (> 0.001 grados ~100m)
    const latDiff = Math.abs(center.lat - prevCenterRef.current.lat);
    const lngDiff = Math.abs(center.lng - prevCenterRef.current.lng);
    
    if (latDiff > 0.001 || lngDiff > 0.001) {
      map.setView([center.lat, center.lng], map.getZoom(), { 
        animate: true,
        duration: 0.5 // Animación más corta
      });
      prevCenterRef.current = center;
    }
  }, [center, map]);
  
  return null;
};

// Componente para manejar clics del mapa
const MapClickHandler: React.FC<{ onMapClick: (e: any) => void }> = ({ onMapClick }) => {
  const map = useMap();
  
  useEffect(() => {
    map.on('click', onMapClick);
    return () => {
      map.off('click', onMapClick);
    };
  }, [map, onMapClick]);
  
  return null;
};

interface MapData {
  shelters?: any[];
  emergencyReports?: any[];
  riskZones?: any[];
  watersheds?: any[];
  userLocation?: { lat: number; lng: number } | null;
}

interface LayerState {
  shelters: boolean;
  emergencyReports: boolean;
  riskZones: boolean;
  watersheds: boolean;
  userLocation: boolean;
}

interface MapPanelProps {
  mapData: MapData;
  onLocationShare?: (location: { lat: number; lng: number }) => void;
  onNotification?: (message: string, severity: string) => void;
  chatMapSync?: any;
  onMapUpdate?: (data: MapData | ((prev: MapData) => MapData)) => void;
}

const MapPanel: React.FC<MapPanelProps> = ({ 
  mapData, 
  onLocationShare, 
  onNotification, 
  chatMapSync,
  onMapUpdate 
}) => {
  const { classes } = useStyles();
  const theme = useTheme();
  const [mapCenter, setMapCenter] = useState({
    lat: parseFloat(process.env.REACT_APP_MAP_CENTER_LAT || '-34.9167'),
    lng: parseFloat(process.env.REACT_APP_MAP_CENTER_LNG || '-57.9500')
  });
  const [mapZoom] = useState(parseInt(process.env.REACT_APP_MAP_ZOOM || '12'));
  const [showInfo, setShowInfo] = useState(false);
  const [layers, setLayers] = useState<LayerState>({
    shelters: true,
    emergencyReports: true,
    riskZones: true,
    watersheds: true,
    userLocation: true
  });
  const [isLoadingLocation, setIsLoadingLocation] = useState(false);
  const mapRef = useRef<any>(null);

  // Efecto para sincronización con el chat
  useEffect(() => {
    if (chatMapSync?.centerMap) {
      setMapCenter(chatMapSync.centerMap);
    }
    
    if (chatMapSync?.showLayer) {
      setLayers(prev => ({ ...prev, [chatMapSync.showLayer]: true }));
    }
  }, [chatMapSync]);

  // Cargar datos iniciales del mapa
  useEffect(() => {
    loadInitialData();
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const loadInitialData = async () => {
    try {
      const [sheltersData, riskZonesData, watershedsData] = await Promise.all([
        getShelters(),
        getRiskZones(),
        getWatersheds()
      ]);
      
      onMapUpdate && onMapUpdate(prev => ({ 
        ...prev, 
        shelters: sheltersData.results || [],
        riskZones: riskZonesData.riskZones || [],
        watersheds: watershedsData.watersheds || []
      }));
    } catch (error) {
      console.error('Error loading initial map data:', error);
    }
  };

  const handleMyLocation = async () => {
    setIsLoadingLocation(true);
    try {
      const location = await getCurrentLocation();
      setMapCenter(location);
      
      if (onLocationShare) {
        onLocationShare(location);
      }
      
      loadNearbyData(location.lat, location.lng);
      
      onNotification && onNotification('Ubicación actualizada', 'success');
    } catch (error: any) {
      console.error('Error getting location:', error);
      onNotification && onNotification(error.message, 'error');
    } finally {
      setIsLoadingLocation(false);
    }
  };

  const loadNearbyData = async (lat: number, lng: number) => {
    try {
      // Solo buscar refugios cercanos al punto clickeado.
      // NO buscar emergency_reports para evitar mostrar "emergencias activas" falsas.
      // Las zonas de riesgo ya se cargan globalmente en loadInitialData.
      const nearbyData = await getNearbyLocations(lat, lng, 'shelter', 10);

      // Usar function updater para evitar stale closures y preservar estado actual
      onMapUpdate && onMapUpdate((prev: MapData) => {
        const updated = { ...prev };

        nearbyData.results?.forEach((result: any) => {
          if (result.type === 'shelters' && result.data?.length) {
            updated.shelters = result.data;
          }
        });

        return updated;
      });
    } catch (error) {
      console.error('Error loading nearby data:', error);
    }
  };

  const handleLayerToggle = (layerName: keyof LayerState) => {
    setLayers(prev => ({ ...prev, [layerName]: !prev[layerName] }));
  };

  const handleMapClick = (e: any) => {
    const { lat, lng } = e.latlng;
    
    // Solo compartir ubicación y cargar datos, NO forzar centrado
    // El usuario puede querer explorar libremente el mapa
    if (onLocationShare) {
      onLocationShare({ lat, lng });
    }
    
    loadNearbyData(lat, lng);
  };

  // Función auxiliar para extraer coordenadas de location_geojson
  const getCoordinates = (item: any): [number, number] | null => {
    if (item.location_geojson?.coordinates) {
      // GeoJSON usa [lng, lat], Leaflet usa [lat, lng]
      return [item.location_geojson.coordinates[1], item.location_geojson.coordinates[0]];
    }
    // Fallback a formato antiguo
    if (item.latitude !== undefined && item.longitude !== undefined) {
      return [item.latitude, item.longitude];
    }
    return null;
  };

  const renderShelterMarkers = () => {
    if (!layers.shelters || !mapData.shelters) return null;
    
    return mapData.shelters
      .map((shelter, index) => {
        const coords = getCoordinates(shelter);
        if (!coords) {
          console.warn('Shelter without valid coordinates:', shelter);
          return null;
        }
        
        return (
        <Marker
          key={`shelter-${shelter.id || index}`}
          position={coords}
          icon={shelterIcon}
        >
        <Popup>
          <Card className={classes.popupCard}>
            <CardContent>
              <Box className={classes.popupHeader}>
                <ShelterIcon sx={{ color: theme.custom.colors.hopeGreen }} />
                <Typography className={classes.popupTitle}>
                  {shelter.name}
                </Typography>
              </Box>
              
              <Box className={classes.popupContent}>
                <Typography variant="body2" color="textSecondary">
                  📍 {shelter.address}
                </Typography>
                
                <Chip
                  label={shelter.is_available ? 'Disponible' : 'Completo'}
                  size="small"
                  className={shelter.is_available ? classes.availableChip : classes.unavailableChip}
                />
                
                <Typography variant="body2" sx={{ mt: 1 }}>
                  👥 Ocupación: {shelter.current_occupancy}/{shelter.capacity}
                </Typography>
                
                {shelter.contact_phone && (
                  <Typography variant="body2">
                    📞 {shelter.contact_phone}
                  </Typography>
                )}
                
                {shelter.services && shelter.services.length > 0 && (
                  <Typography variant="body2">
                    🔧 Servicios: {shelter.services.join(', ')}
                  </Typography>
                )}
              </Box>
            </CardContent>
          </Card>
        </Popup>
      </Marker>
        );
      })
      .filter(marker => marker !== null);
  };

  const renderEmergencyReportMarkers = () => {
    if (!layers.emergencyReports || !mapData.emergencyReports) return null;
    
    return mapData.emergencyReports
      .map((report, index) => {
        const coords = getCoordinates(report);
        if (!coords) {
          console.warn('Report without valid coordinates:', report);
          return null;
        }
        
        return (
        <Marker
          key={`report-${report.id || index}`}
          position={coords}
          icon={emergencyIcon}
        >
        <Popup>
          <Card className={classes.popupCard}>
            <CardContent>
              <Box className={classes.popupHeader}>
                <ReportIcon sx={{ color: theme.palette.error.main }} />
                <Typography className={classes.popupTitle}>
                  Emergencia Reportada
                </Typography>
              </Box>
              
              <Box className={classes.popupContent}>
                <Chip
                  label={report.event_type}
                  size="small"
                  className={classes.emergencyChip}
                />
                
                <Typography variant="body2" sx={{ mt: 1 }}>
                  {report.description}
                </Typography>
                
                <Typography variant="caption" color="textSecondary">
                  📅 {new Date(report.created_at).toLocaleString()}
                </Typography>
              </Box>
            </CardContent>
          </Card>
        </Popup>
      </Marker>
        );
      })
      .filter(marker => marker !== null);
  };

  const renderRiskZonePolygons = () => {
    if (!layers.riskZones || !mapData.riskZones) return null;
    
    // Colores por nivel de riesgo
    const getRiskColor = (level: string) => {
      switch (level?.toLowerCase()) {
        case 'high':
        case 'alto':
          return '#F44336'; // Rojo
        case 'medium':
        case 'medio':
          return '#FB8C00'; // Naranja
        case 'low':
        case 'bajo':
          return '#FDD835'; // Amarillo
        case 'critical':
        case 'crítico':
          return '#B71C1C'; // Rojo oscuro
        default:
          return '#FB8C00'; // Naranja por defecto
      }
    };

    return mapData.riskZones
      .map((zone, index) => {
        // Extraer coordenadas del área (polígono)
        let coordinates: any = null;
        
        if (zone.area_geojson?.coordinates) {
          // Formato PostGIS: area_geojson.coordinates
          coordinates = zone.area_geojson.coordinates[0]; // El primer anillo del polígono
        } else if (zone.geometry?.coordinates) {
          // Formato GeoJSON directo
          coordinates = zone.geometry.coordinates[0];
        } else if (zone.area_coordinates) {
          // Formato alternativo
          coordinates = zone.area_coordinates[0];
        }

        if (!coordinates || !Array.isArray(coordinates)) {
          console.warn('Risk zone without valid coordinates:', zone);
          return null;
        }

        // Convertir coordenadas de [lng, lat] a [lat, lng] para Leaflet
        const positions: [number, number][] = coordinates.map((coord: number[]) => {
          if (!coord || coord.length < 2) return [0, 0] as [number, number];
          return [coord[1], coord[0]] as [number, number];
        });
        
        const color = getRiskColor(zone.risk_level || zone.nivel);
        
        return (
          <Polygon
            key={`risk-zone-${zone.id || index}`}
            positions={positions}
            pathOptions={{
              color: color,
              fillColor: color,
              fillOpacity: 0.3,
              weight: 2,
              opacity: 0.8,
            }}
          >
            <Popup>
              <Card className={classes.popupCard}>
                <CardContent>
                  <Box className={classes.popupHeader}>
                    <WarningIcon sx={{ color: color }} />
                    <Typography className={classes.popupTitle}>
                      {zone.name || zone.nombre}
                    </Typography>
                  </Box>
                  
                  <Box className={classes.popupContent}>
                    <Chip
                      label={`Riesgo ${zone.risk_level || zone.nivel}`}
                      size="small"
                      sx={{ 
                        backgroundColor: color,
                        color: 'white',
                        fontWeight: 600,
                        mb: 1
                      }}
                    />
                    
                    {zone.description && (
                      <Typography variant="body2" sx={{ mt: 1 }}>
                        {zone.description}
                      </Typography>
                    )}
                    
                    {zone.cuenca && (
                      <Typography variant="body2" color="textSecondary">
                        🌊 {zone.cuenca}
                      </Typography>
                    )}
                    
                    {zone.poblacion_aprox && (
                      <Typography variant="body2" color="textSecondary">
                        👥 Población: ~{zone.poblacion_aprox.toLocaleString()}
                      </Typography>
                    )}
                  </Box>
                </CardContent>
              </Card>
            </Popup>
          </Polygon>
        );
      })
      .filter(polygon => polygon !== null);
  };

  const renderWatershedPolygons = () => {
    if (!layers.watersheds || !mapData.watersheds) return null;
    
    // Color para cuencas: azul translúcido
    const watershedColor = '#2196F3'; // Azul Material-UI
    
    return mapData.watersheds
      .map((watershed, index) => {
        // Extraer coordenadas del área (polígono)
        let coordinates: any = null;
        
        if (watershed.area_geojson?.coordinates) {
          // Formato PostGIS: area_geojson.coordinates
          coordinates = watershed.area_geojson.coordinates[0]; // El primer anillo del polígono
        } else if (watershed.geometry?.coordinates) {
          // Formato GeoJSON directo
          coordinates = watershed.geometry.coordinates[0];
        } else if (watershed.area_coordinates) {
          // Formato alternativo
          coordinates = watershed.area_coordinates[0];
        }

        if (!coordinates || !Array.isArray(coordinates)) {
          console.warn('Watershed without valid coordinates:', watershed);
          return null;
        }

        // Convertir coordenadas de [lng, lat] a [lat, lng] para Leaflet
        const positions: [number, number][] = coordinates.map((coord: number[]) => {
          if (!coord || coord.length < 2) return [0, 0] as [number, number];
          return [coord[1], coord[0]] as [number, number];
        });
        
        return (
          <Polygon
            key={`watershed-${watershed.id || index}`}
            positions={positions}
            pathOptions={{
              color: watershedColor,
              fillColor: watershedColor,
              fillOpacity: 0.15,
              weight: 2,
              opacity: 0.6,
              dashArray: '5, 10',
            }}
          >
            <Popup>
              <Card className={classes.popupCard}>
                <CardContent>
                  <Box className={classes.popupHeader}>
                    <Typography className={classes.popupTitle}>
                      🌊 {watershed.nombre}
                    </Typography>
                  </Box>
                  
                  <Box className={classes.popupContent}>
                    {watershed.tipo && (
                      <Chip
                        label={watershed.tipo.toUpperCase()}
                        size="small"
                        sx={{ 
                          backgroundColor: '#2196F3',
                          color: 'white',
                          fontWeight: 600,
                          mb: 1
                        }}
                      />
                    )}
                    
                    {watershed.superficie_km2 && (
                      <Typography variant="body2" color="textSecondary">
                        📏 Superficie: {watershed.superficie_km2} km²
                      </Typography>
                    )}
                    
                    {watershed.pendiente_media && (
                      <Typography variant="body2" color="textSecondary">
                        📐 Pendiente media: {watershed.pendiente_media}%
                      </Typography>
                    )}
                    
                    {watershed.municipios && watershed.municipios.length > 0 && (
                      <Typography variant="body2" color="textSecondary">
                        🏘️ Municipios: {watershed.municipios.join(', ')}
                      </Typography>
                    )}
                    
                    {watershed.observaciones && (
                      <Typography variant="body2" sx={{ mt: 1, fontStyle: 'italic' }}>
                        {watershed.observaciones}
                      </Typography>
                    )}
                  </Box>
                </CardContent>
              </Card>
            </Popup>
          </Polygon>
        );
      })
      .filter(polygon => polygon !== null);
  };

  const renderUserLocationMarker = () => {
    if (!layers.userLocation || !mapData.userLocation) return null;
    
    return (
      <Marker
        position={[mapData.userLocation.lat, mapData.userLocation.lng]}
        icon={userIcon}
      >
        <Popup>
          <Box sx={{ textAlign: 'center', p: 1 }}>
            <Typography variant="subtitle2" fontWeight={600}>
              📍 Tu ubicación
            </Typography>
            <Typography variant="body2" color="textSecondary">
              {mapData.userLocation.lat.toFixed(6)}, {mapData.userLocation.lng.toFixed(6)}
            </Typography>
          </Box>
        </Popup>
      </Marker>
    );
  };

  const InfoPanel = () => (
    <Paper className={classes.infoPanel}>
      <Box className={classes.infoPanelHeader}>
        <Typography variant="h6" fontWeight={600}>
          🗺️ Control de Capas
        </Typography>
      </Box>
      
      <Box className={classes.infoPanelContent}>
        <FormControlLabel
          control={
            <Switch 
              checked={layers.shelters}
              onChange={() => handleLayerToggle('shelters')}
              color="primary"
            />
          }
          label={
            <Box sx={{ display: 'flex', alignItems: 'center' }}>
              <ShelterIcon className={classes.layerIcon} sx={{ color: theme.custom.colors.hopeGreen }} />
              Refugios ({mapData.shelters?.length || 0})
            </Box>
          }
          className={classes.layerControl}
        />
        
        <FormControlLabel
          control={
            <Switch 
              checked={layers.emergencyReports}
              onChange={() => handleLayerToggle('emergencyReports')}
              color="primary"
            />
          }
          label={
            <Box sx={{ display: 'flex', alignItems: 'center' }}>
              <ReportIcon className={classes.layerIcon} sx={{ color: theme.palette.error.main }} />
              Emergencias ({mapData.emergencyReports?.length || 0})
            </Box>
          }
          className={classes.layerControl}
        />
        
        <FormControlLabel
          control={
            <Switch 
              checked={layers.riskZones}
              onChange={() => handleLayerToggle('riskZones')}
              color="primary"
            />
          }
          label={
            <Box sx={{ display: 'flex', alignItems: 'center' }}>
              <WarningIcon className={classes.layerIcon} sx={{ color: theme.custom.colors.alertOrange }} />
              Zonas de Riesgo ({mapData.riskZones?.length || 0})
            </Box>
          }
          className={classes.layerControl}
        />
        
        <FormControlLabel
          control={
            <Switch 
              checked={layers.watersheds}
              onChange={() => handleLayerToggle('watersheds')}
              color="primary"
            />
          }
          label={
            <Box sx={{ display: 'flex', alignItems: 'center' }}>
              <span className={classes.layerIcon}>🌊</span>
              Cuencas ({mapData.watersheds?.length || 0})
            </Box>
          }
          className={classes.layerControl}
        />
        
        {mapData.userLocation && (
          <Box sx={{ mt: 2, pt: 2, borderTop: `1px solid ${theme.palette.divider}` }}>
            <Typography variant="subtitle2" color="textPrimary" fontWeight={600}>
              📍 Tu ubicación:
            </Typography>
            <Typography variant="body2" color="textSecondary">
              {mapData.userLocation.lat.toFixed(6)}, {mapData.userLocation.lng.toFixed(6)}
            </Typography>
          </Box>
        )}
      </Box>
    </Paper>
  );

  const MapLegend = () => (
    <Paper className={classes.legendContainer}>
      <Typography className={classes.legendTitle}>
        📋 Leyenda
      </Typography>
      
      <Box className={classes.legendItem}>
        <Box className={classes.legendIcon} sx={{ backgroundColor: '#43A047', color: 'white' }}>
          🏠
        </Box>
        Refugios disponibles
      </Box>
      
      <Box className={classes.legendItem}>
        <Box className={classes.legendIcon} sx={{ backgroundColor: '#F44336', color: 'white' }}>
          🚨
        </Box>
        Emergencias activas
      </Box>
      
      <Box className={classes.legendItem}>
        <Box className={classes.legendIcon} sx={{ backgroundColor: '#1E88E5', color: 'white' }}>
          📍
        </Box>
        Tu ubicación
      </Box>
      
      <Typography variant="caption" fontWeight={600} sx={{ mt: 1, mb: 0.5, display: 'block' }}>
        Zonas de Riesgo:
      </Typography>
      
      <Box className={classes.legendItem}>
        <Box className={classes.legendIcon} sx={{ backgroundColor: '#B71C1C', border: '2px solid #B71C1C' }}>
        </Box>
        Crítico
      </Box>
      
      <Box className={classes.legendItem}>
        <Box className={classes.legendIcon} sx={{ backgroundColor: '#F44336', border: '2px solid #F44336' }}>
        </Box>
        Alto
      </Box>
      
      <Box className={classes.legendItem}>
        <Box className={classes.legendIcon} sx={{ backgroundColor: '#FB8C00', border: '2px solid #FB8C00' }}>
        </Box>
        Medio
      </Box>
      
      <Box className={classes.legendItem}>
        <Box className={classes.legendIcon} sx={{ backgroundColor: '#FDD835', border: '2px solid #FDD835' }}>
        </Box>
        Bajo
      </Box>
      
      <Typography variant="caption" fontWeight={600} sx={{ mt: 1, mb: 0.5, display: 'block' }}>
        Cuencas:
      </Typography>
      
      <Box className={classes.legendItem}>
        <Box className={classes.legendIcon} sx={{ 
          backgroundColor: 'transparent', 
          border: '2px dashed #2196F3',
          width: 20,
          height: 12
        }}>
        </Box>
        Cuencas hidrográficas
      </Box>
    </Paper>
  );

  return (
    <Box className={classes.mapContainer}>
      {/* Mapa */}
      <MapContainer
        center={[mapCenter.lat, mapCenter.lng]}
        zoom={mapZoom}
        style={{ height: '100%', width: '100%' }}
        ref={mapRef}
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://cartodb-basemaps-{s}.global.ssl.fastly.net/light_all/{z}/{x}/{y}.png"
        />
        
        <MapCenter center={mapCenter} />
        <MapClickHandler onMapClick={handleMapClick} />
        
        {renderWatershedPolygons()}
        {renderRiskZonePolygons()}
        {renderShelterMarkers()}
        {renderEmergencyReportMarkers()}
        {renderUserLocationMarker()}
      </MapContainer>

      {/* Controles del mapa */}
      <Box className={classes.controlsContainer}>
        <Tooltip title="Mi ubicación" placement="left">
          <Fab
            size="medium"
            className={classes.locationButton}
            onClick={handleMyLocation}
            disabled={isLoadingLocation}
          >
            <MyLocationIcon />
          </Fab>
        </Tooltip>
        
        <Tooltip title={showInfo ? "Ocultar info" : "Mostrar info"} placement="left">
          <Fab
            size="small"
            className={classes.infoButton}
            onClick={() => setShowInfo(!showInfo)}
          >
            <InfoIcon />
          </Fab>
        </Tooltip>
      </Box>

      {/* Panel de información */}
      {showInfo && <InfoPanel />}

      {/* Leyenda del mapa */}
      <MapLegend />
    </Box>
  );
};

export default MapPanel;