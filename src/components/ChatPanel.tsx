import React, { useState, useRef, useEffect } from 'react';
import {
  Box,
  TextField,
  IconButton,
  Typography,
  Paper,
  Avatar,
  Chip,
  Button,
  ButtonGroup,
  Tooltip,
  CircularProgress,
  Divider,
  useTheme,
} from '@mui/material';
import {
  Send as SendIcon,
  LocationOn as LocationIcon,
  Warning as WarningIcon,
  Home as ShelterIcon,
  Report as ReportIcon,
  Person as UserIcon,
} from '@mui/icons-material';
import { makeStyles } from 'tss-react/mui';
import { sendMessage, getCurrentLocation, formatCoordinates } from '../services/api';

const useStyles = makeStyles()((theme) => ({
  chatContainer: {
    display: 'flex',
    flexDirection: 'column',
    height: '100%',
    backgroundColor: theme.custom.colors.backgroundLight,
    overflow: 'hidden', // Prevenir overflow del contenedor principal
  },
  chatHeader: {
    padding: theme.spacing(3),
    background: `linear-gradient(135deg, ${theme.custom.colors.waterBlue} 0%, #1976D2 100%)`,
    color: 'white',
    borderRadius: '0 0 24px 24px',
    flexShrink: 0, // No permitir que se encoja
  },
  headerTitle: {
    fontWeight: 700,
    fontSize: '1.25rem',
    marginBottom: theme.spacing(0.5),
  },
  headerSubtitle: {
    opacity: 0.9,
    fontSize: '0.875rem',
  },
  quickActionsContainer: {
    padding: theme.spacing(2, 3),
    backgroundColor: 'white',
    borderBottom: `1px solid ${theme.palette.divider}`,
    flexShrink: 0, // No permitir que se encoja
  },
  quickActionsTitle: {
    fontWeight: 600,
    color: theme.custom.colors.textPrimary,
    marginBottom: theme.spacing(1.5),
    fontSize: '0.875rem',
  },
  actionButton: {
    borderRadius: 12,
    padding: theme.spacing(1, 2),
    fontWeight: 600,
    fontSize: '0.875rem',
    textTransform: 'none',
    boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
    transition: 'all 0.2s ease',
    '&:hover': {
      transform: 'translateY(-1px)',
      boxShadow: '0 4px 12px rgba(0,0,0,0.15)',
    },
    '&.riesgo': {
      backgroundColor: theme.custom.colors.alertOrange,
      color: 'white',
      '&:hover': {
        backgroundColor: '#F57C00',
      },
    },
    '&.refugio': {
      backgroundColor: theme.custom.colors.hopeGreen,
      color: 'white',
      '&:hover': {
        backgroundColor: '#388E3C',
      },
    },
    '&.emergencia': {
      backgroundColor: theme.palette.error.main,
      color: 'white',
      '&:hover': {
        backgroundColor: '#D32F2F',
      },
    },
  },
  messagesContainer: {
    flex: 1,
    overflowY: 'auto',
    overflowX: 'hidden', // Prevenir scroll horizontal
    padding: theme.spacing(2),
    display: 'flex',
    flexDirection: 'column',
    gap: theme.spacing(2),
    minHeight: 0, // Permitir que flex shrink funcione correctamente
  },
  messageWrapper: {
    display: 'flex',
    alignItems: 'flex-end',
    gap: theme.spacing(1),
    maxWidth: '85%',
  },
  userMessageWrapper: {
    alignSelf: 'flex-end',
    flexDirection: 'row-reverse',
  },
  botMessageWrapper: {
    alignSelf: 'flex-start',
  },
  messageBubble: {
    padding: theme.spacing(2, 3),
    borderRadius: 20,
    maxWidth: '100%',
    wordWrap: 'break-word',
    boxShadow: '0 2px 12px rgba(0,0,0,0.08)',
  },
  userBubble: {
    backgroundColor: '#E8F5E8',
    color: theme.custom.colors.textPrimary,
    borderBottomRightRadius: 8,
  },
  botBubble: {
    backgroundColor: 'white',
    color: theme.custom.colors.textPrimary,
    borderBottomLeftRadius: 8,
    border: `1px solid ${theme.palette.divider}`,
  },
  messageText: {
    fontSize: '1rem',
    lineHeight: 1.5,
    margin: 0,
  },
  messageTime: {
    fontSize: '0.75rem',
    color: theme.custom.colors.textSecondary,
    marginTop: theme.spacing(0.5),
    display: 'block',
  },
  avatarContainer: {
    display: 'flex',
    alignItems: 'flex-end',
  },
  hydroAvatar: {
    width: 36,
    height: 36,
    backgroundColor: theme.custom.colors.waterBlue,
    '& img': {
      width: 24,
      height: 24,
    },
  },
  userAvatar: {
    width: 36,
    height: 36,
    backgroundColor: theme.custom.colors.hopeGreen,
  },
  inputContainer: {
    padding: theme.spacing(2, 3, 3, 3),
    backgroundColor: 'white',
    borderTop: `1px solid ${theme.palette.divider}`,
    flexShrink: 0, // No permitir que se encoja
  },
  inputBox: {
    display: 'flex',
    alignItems: 'flex-end',
    gap: theme.spacing(1),
    backgroundColor: theme.custom.colors.backgroundLight,
    borderRadius: 24,
    padding: theme.spacing(1),
    boxShadow: '0 2px 12px rgba(0,0,0,0.08)',
  },
  textField: {
    flex: 1,
    '& .MuiOutlinedInput-root': {
      borderRadius: 20,
      backgroundColor: 'white',
      border: 'none',
      '& fieldset': {
        border: 'none',
      },
      '&:hover fieldset': {
        border: 'none',
      },
      '&.Mui-focused fieldset': {
        border: `2px solid ${theme.custom.colors.waterBlue}`,
      },
    },
    '& .MuiInputBase-input': {
      padding: theme.spacing(1.5, 2),
      fontSize: '1rem',
    },
  },
  actionIconButton: {
    backgroundColor: theme.custom.colors.waterBlue,
    color: 'white',
    width: 44,
    height: 44,
    '&:hover': {
      backgroundColor: '#1565C0',
      transform: 'scale(1.05)',
    },
    '&:disabled': {
      backgroundColor: theme.palette.action.disabledBackground,
    },
  },
  locationChip: {
    backgroundColor: theme.custom.colors.waterBlue,
    color: 'white',
    fontWeight: 500,
    marginTop: theme.spacing(1),
  },
  typingIndicator: {
    display: 'flex',
    alignItems: 'center',
    gap: theme.spacing(1),
    padding: theme.spacing(1.5, 2),
    backgroundColor: 'white',
    borderRadius: 20,
    borderBottomLeftRadius: 8,
    boxShadow: '0 2px 12px rgba(0,0,0,0.08)',
    border: `1px solid ${theme.palette.divider}`,
  },
}));

interface Message {
  id: string;
  text: string;
  isUser: boolean;
  timestamp: Date;
  type?: string;
  data?: any;
}

interface ChatPanelProps {
  onResponse?: (response: any) => void;
  userLocation?: { lat: number; lng: number } | null;
  systemStatus?: any;
  onNotification?: (message: string, severity: string) => void;
  chatMapSync?: any;
}

const ChatPanel: React.FC<ChatPanelProps> = ({ 
  onResponse, 
  userLocation, 
  systemStatus, 
  onNotification,
  chatMapSync 
}) => {
  const { classes } = useStyles();
  const theme = useTheme();
  const [messages, setMessages] = useState<Message[]>([
    {
      id: 'welcome-1',
      text: '¡Hola! 👋 Soy Hydro, tu asistente para emergencias hídricas.',
      isUser: false,
      timestamp: new Date(),
      type: 'greeting'
    },
    {
      id: 'welcome-2',
      text: 'Estoy aquí para ayudarte a encontrar refugios, evaluar riesgos o reportar emergencias. ¿En qué puedo asistirte?',
      isUser: false,
      timestamp: new Date(),
      type: 'greeting'
    }
  ]);
  const [inputValue, setInputValue] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isGettingLocation, setIsGettingLocation] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  useEffect(() => {
    if (chatMapSync?.userLocation && userLocation) {
      const locationMessage = `📍 Mi ubicación: ${formatCoordinates(userLocation.lat, userLocation.lng)}`;
      // Enviar a Rasa para que continúe el flujo conversacional (ej: búsqueda de refugios, riesgo, etc.)
      handleSendMessage(locationMessage);
    }
  }, [chatMapSync?.userLocation]); // eslint-disable-line react-hooks/exhaustive-deps

  const addMessage = (text: string, isUser: boolean, type: string = 'text', data: any = null): Message => {
    const newMessage: Message = {
      id: `${Date.now()}-${Math.random()}`,
      text,
      isUser,
      timestamp: new Date(),
      type,
      data
    };
    setMessages(prev => [...prev, newMessage]);
    return newMessage;
  };

  const handleSendMessage = async (messageText?: string, sendToBot: boolean = true) => {
    const text = messageText || inputValue.trim();
    if (!text) return;

    addMessage(text, true);
    if (!messageText) {
      setInputValue('');
    }

    if (!sendToBot) return;

    setIsLoading(true);

    try {
      const response = await sendMessage(text, userLocation || undefined);
      
      if (response) {
        let botMessage = '';
        if (typeof response === 'string') {
          botMessage = response;
        } else if (response.response) {
          botMessage = response.response;
        } else if (response.message) {
          botMessage = response.message;
        } else {
          botMessage = 'Recibido. ¿Hay algo más en lo que pueda ayudarte?';
        }
        
        setTimeout(() => {
          addMessage(botMessage, false, 'bot_response', response);
          
          if (onResponse) {
            onResponse(response);
          }
          
          checkForMapIntegration(response);
        }, 1000);
      }
    } catch (error) {
      console.error('Error sending message:', error);
      setTimeout(() => {
        addMessage(
          'Lo siento, hubo un problema al procesar tu mensaje. Por favor, intenta nuevamente. 😔',
          false,
          'error'
        );
      }, 1000);
      onNotification && onNotification('Error de comunicación con el chatbot', 'error');
    } finally {
      setTimeout(() => setIsLoading(false), 1000);
    }
  };

  const checkForMapIntegration = (response: any) => {
    let text = '';
    if (typeof response === 'string') {
      text = response.toLowerCase();
    } else if (response.response) {
      text = response.response.toLowerCase();
    } else if (response.message) {
      text = response.message.toLowerCase();
    }
    
    if (text.includes('refugio') || text.includes('cerca') || text.includes('buscar')) {
      if (userLocation && onResponse) {
        onResponse({
          type: 'auto_search',
          center: userLocation,
          search_type: 'shelter'
        });
      }
    }
  };

  const handleKeyPress = (event: React.KeyboardEvent) => {
    if (event.key === 'Enter' && !event.shiftKey) {
      event.preventDefault();
      handleSendMessage();
    }
  };

  const handleGetLocation = async () => {
    setIsGettingLocation(true);
    try {
      const location = await getCurrentLocation();
      
      // Solo notificar al mapa; el useEffect de chatMapSync.userLocation
      // se encarga de mostrar el mensaje y enviarlo a Rasa
      if (onResponse) {
        onResponse({
          type: 'location_shared',
          location: location,
          center: location
        });
      }
      
      onNotification && onNotification('Ubicación compartida exitosamente', 'success');
    } catch (error: any) {
      console.error('Error getting location:', error);
      onNotification && onNotification(error.message, 'error');
    } finally {
      setIsGettingLocation(false);
    }
  };

  const handleQuickAction = (action: string) => {
    const quickMessages: Record<string, string> = {
      riesgo: '¿Cuál es el nivel de riesgo en mi zona? ⚠️',
      refugio: 'Necesito encontrar refugios cercanos 🏠',
      emergencia: 'Quiero reportar una emergencia 🚨'
    };

    if (quickMessages[action]) {
      handleSendMessage(quickMessages[action]);
    }
  };

  const renderMessage = (message: Message) => {
    const isUser = message.isUser;
    
    return (
      <Box
        key={message.id}
        className={`${classes.messageWrapper} ${
          isUser ? classes.userMessageWrapper : classes.botMessageWrapper
        }`}
      >
        <Box className={classes.avatarContainer}>
          <Avatar className={isUser ? classes.userAvatar : classes.hydroAvatar}>
            {isUser ? (
              <UserIcon />
            ) : (
              <img src="/imgs/hydro-avatar.svg" alt="Hydro" />
            )}
          </Avatar>
        </Box>
        
        <Box>
          <Paper 
            className={`${classes.messageBubble} ${
              isUser ? classes.userBubble : classes.botBubble
            }`}
            elevation={0}
          >
            <Typography className={classes.messageText}>
              {message.text}
            </Typography>
            <Typography className={classes.messageTime}>
              {message.timestamp.toLocaleTimeString([], { 
                hour: '2-digit', 
                minute: '2-digit' 
              })}
            </Typography>
          </Paper>
          
          {message.type === 'location' && (
            <Chip
              icon={<LocationIcon />}
              label="Ubicación compartida"
              size="small"
              className={classes.locationChip}
            />
          )}
        </Box>
      </Box>
    );
  };

  return (
    <Box className={classes.chatContainer}>
      {/* Header del Chat */}
      <Box className={classes.chatHeader}>
        <Typography className={classes.headerTitle}>
          💬 Asistente Hydro
        </Typography>
        <Typography className={classes.headerSubtitle}>
          Siempre aquí para ayudarte en emergencias hídricas
        </Typography>
      </Box>

      {/* Acciones Rápidas */}
      <Box className={classes.quickActionsContainer}>
        <Typography className={classes.quickActionsTitle}>
          ⚡ Acciones rápidas:
        </Typography>
        <ButtonGroup size="small" sx={{ flexWrap: 'wrap', gap: 1 }}>
          <Button
            className={`${classes.actionButton} riesgo`}
            startIcon={<WarningIcon />}
            onClick={() => handleQuickAction('riesgo')}
          >
            Ver riesgo
          </Button>
          <Button
            className={`${classes.actionButton} refugio`}
            startIcon={<ShelterIcon />}
            onClick={() => handleQuickAction('refugio')}
          >
            Refugios
          </Button>
          <Button
            className={`${classes.actionButton} emergencia`}
            startIcon={<ReportIcon />}
            onClick={() => handleQuickAction('emergencia')}
          >
            Emergencia
          </Button>
        </ButtonGroup>
      </Box>

      <Divider />

      {/* Área de Mensajes */}
      <Box className={classes.messagesContainer}>
        {messages.map(renderMessage)}
        
        {isLoading && (
          <Box className={`${classes.messageWrapper} ${classes.botMessageWrapper}`}>
            <Box className={classes.avatarContainer}>
              <Avatar className={classes.hydroAvatar}>
                <img src="/imgs/hydro-avatar.svg" alt="Hydro" />
              </Avatar>
            </Box>
            <Box className={classes.typingIndicator}>
              <CircularProgress size={16} sx={{ color: theme.custom.colors.waterBlue }} />
              <Typography variant="body2" color="textSecondary">
                Hydro está escribiendo...
              </Typography>
            </Box>
          </Box>
        )}
        
        <div ref={messagesEndRef} />
      </Box>

      {/* Área de Input */}
      <Box className={classes.inputContainer}>
        <Box className={classes.inputBox}>
          <TextField
            className={classes.textField}
            multiline
            maxRows={3}
            placeholder="Escribí tu consulta o pedí ayuda..."
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            onKeyPress={handleKeyPress}
            disabled={isLoading}
            variant="outlined"
          />
          
          <Tooltip title="Compartir ubicación">
            <IconButton
              className={classes.actionIconButton}
              onClick={handleGetLocation}
              disabled={isGettingLocation || isLoading}
              size="small"
            >
              {isGettingLocation ? (
                <CircularProgress size={20} color="inherit" />
              ) : (
                <LocationIcon />
              )}
            </IconButton>
          </Tooltip>
          
          <Tooltip title="Enviar mensaje">
            <IconButton
              className={classes.actionIconButton}
              onClick={() => handleSendMessage()}
              disabled={!inputValue.trim() || isLoading}
              size="small"
            >
              <SendIcon />
            </IconButton>
          </Tooltip>
        </Box>
      </Box>
    </Box>
  );
};

export default ChatPanel;