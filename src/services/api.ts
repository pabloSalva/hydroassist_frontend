import axios from 'axios';

// URL del backend Django - única comunicación del frontend
const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:8000/api';

// Configurar axios para la API de Django
const apiClient = axios.create({
  baseURL: API_BASE_URL,
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Interfaces TypeScript
export interface SystemStatus {
  system_health: string;
  statistics: {
    available_shelters: number;
    total_shelters: number;
    active_emergencies: number;
  };
}

export interface ChatResponse {
  message: string;
  response?: string;
  type?: 'shelters' | 'risk_zones' | 'emergency_reports' | 'auto_search' | 'location_shared';
  geojson?: any[];
  center?: { lat: number; lng: number };
  search_type?: string;
  location?: { lat: number; lng: number };
}

export interface Location {
  lat: number;
  lng: number;
}

// ===== FUNCIONES API - TODAS VAN A DJANGO =====

/**
 * Obtener estado del sistema desde Django
 */
export const getSystemStatus = async (): Promise<SystemStatus> => {
  try {
    const response = await apiClient.get('/system-status/');
    return response.data;
  } catch (error) {
    console.error('Error getting system status:', error);
    // Fallback para desarrollo
    return {
      system_health: 'normal',
      statistics: {
        available_shelters: 12,
        total_shelters: 15,
        active_emergencies: 2
      }
    };
  }
};

/**
 * Enviar mensaje de chat a Django
 * Django se encarga de comunicarse con Flask si es necesario
 */
export const sendChatMessage = async (
  message: string, 
  userLocation?: Location
): Promise<ChatResponse> => {
  try {
    const payload: any = { message };
    
    if (userLocation) {
      payload.user_location = {
        lat: userLocation.lat,
        lng: userLocation.lng
      };
    }

    const response = await apiClient.post('/chat/', payload);
    return response.data;
  } catch (error) {
    console.error('Error sending chat message:', error);
    // Fallback para desarrollo
    return {
      message: "Error de conexión. Intenta más tarde.",
      response: "Error de conexión. Intenta más tarde.",
    };
  }
};

/**
 * Alias para compatibilidad con componentes existentes
 */
export const sendMessage = sendChatMessage;

/**
 * Obtener datos del mapa desde Django
 */
export const getMapData = async () => {
  try {
    const response = await apiClient.get('/map-data/');
    return response.data;
  } catch (error) {
    console.error('Error getting map data:', error);
    // Fallback para desarrollo
    return {
      shelters: [],
      riskZones: [],
      emergencyReports: []
    };
  }
};

/**
 * Obtener refugios cercanos desde Django
 */
export const getNearShelters = async (location: Location) => {
  try {
    const response = await apiClient.post('/shelters/near/', {
      lat: location.lat,
      lng: location.lng
    });
    return response.data;
  } catch (error) {
    console.error('Error getting near shelters:', error);
    return { shelters: [] };
  }
};

/**
 * Reportar emergencia a Django
 */
export const reportEmergency = async (
  location: Location,
  description: string,
  severity: 'low' | 'medium' | 'high' = 'medium'
) => {
  try {
    const response = await apiClient.post('/emergency-reports/', {
      lat: location.lat,
      lng: location.lng,
      description,
      severity,
      timestamp: new Date().toISOString()
    });
    return response.data;
  } catch (error) {
    console.error('Error reporting emergency:', error);
    throw error;
  }
};

/**
 * Obtener zonas de riesgo desde Django
 */
export const getRiskZones = async () => {
  try {
    const response = await apiClient.get('/risk-zones/');
    // El endpoint ahora usa paginación, convertir results a riskZones
    return { 
      riskZones: response.data.results || [],
      count: response.data.count || 0
    };
  } catch (error) {
    console.error('Error getting risk zones:', error);
    return { riskZones: [], count: 0 };
  }
};

/**
 * Obtener cuencas hidrográficas desde Django
 */
export const getWatersheds = async () => {
  try {
    const response = await apiClient.get('/watersheds/');
    return { 
      watersheds: response.data.results || [],
      count: response.data.count || 0
    };
  } catch (error) {
    console.error('Error getting watersheds:', error);
    return { watersheds: [], count: 0 };
  }
};

/**
 * Obtener refugios desde Django (función para compatibilidad con MapPanel)
 */
export const getShelters = async () => {
  try {
    const response = await apiClient.get('/shelters/');
    return response.data;
  } catch (error) {
    console.error('Error getting shelters:', error);
    return { results: [] };
  }
};

/**
 * Obtener ubicaciones cercanas desde Django
 */
export const getNearbyLocations = async (
  lat: number, 
  lng: number, 
  type: string = 'all', 
  radius: number = 10
) => {
  try {
    const response = await apiClient.post('/geo/nearby/', {
      lat,
      lng,
      type,
      radius
    });
    return response.data;
  } catch (error) {
    console.error('Error getting nearby locations:', error);
    return { results: [] };
  }
};

/**
 * Obtener evaluación de riesgo para una ubicación
 */
export const getRiskAssessment = async (lat: number, lng: number) => {
  try {
    const response = await apiClient.post('/risk-assessment/', {
      lat,
      lng
    });
    return response.data;
  } catch (error) {
    console.error('Error getting risk assessment:', error);
    return { 
      risk_assessment: { 
        risk_zones: [], 
        risk_level: 'normal' 
      } 
    };
  }
};

/**
 * Obtener ubicación actual del usuario
 * Esta función sigue siendo del lado cliente pero los datos se pueden enviar a Django
 */
export const getCurrentLocation = (): Promise<Location> => {
  return new Promise((resolve, reject) => {
    if (!navigator.geolocation) {
      reject(new Error('Geolocalización no soportada'));
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (position) => {
        const location = {
          lat: position.coords.latitude,
          lng: position.coords.longitude
        };
        resolve(location);
      },
      (error) => {
        console.error('Error getting location:', error);
        // Fallback a Buenos Aires
        resolve({
          lat: -34.6037,
          lng: -58.3816
        });
      },
      {
        enableHighAccuracy: true,
        timeout: 10000,
        maximumAge: 300000 // 5 minutos
      }
    );
  });
};

/**
 * Formatear coordenadas para display
 */
export const formatCoordinates = (lat: number, lng: number): string => {
  return `${lat.toFixed(4)}, ${lng.toFixed(4)}`;
};

/**
 * Compartir ubicación con Django (para estadísticas, etc.)
 */
export const shareLocationWithBackend = async (location: Location) => {
  try {
    await apiClient.post('/user-location/', {
      lat: location.lat,
      lng: location.lng,
      timestamp: new Date().toISOString()
    });
  } catch (error) {
    // No es crítico si falla
    console.warn('Could not share location with backend:', error);
  }
};

// Interceptor para manejar errores globalmente
apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      console.warn('Authentication required');
    } else if (error.response?.status >= 500) {
      console.error('Server error:', error.response.status);
    }
    return Promise.reject(error);
  }
);

export default apiClient;