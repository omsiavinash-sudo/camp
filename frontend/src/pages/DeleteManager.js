import React, { useState, useEffect } from 'react';
import {
  Box,
  Container,
  Typography,
  Grid,
  Card,
  CardContent,
  Button,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  List,
  ListItem,
  ListItemText,
  IconButton,
  Tooltip,
  Alert,
  Fade,
  Grow,
  alpha,
  TextField,
  InputAdornment,
  CircularProgress
} from '@mui/material';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import DeleteIcon from '@mui/icons-material/Delete';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import CampIcon from '@mui/icons-material/Business';
import PeopleIcon from '@mui/icons-material/People';
import ManageAccountsIcon from '@mui/icons-material/ManageAccounts';
import LocalHospitalIcon from '@mui/icons-material/LocalHospital';
import VisibilityIcon from '@mui/icons-material/Visibility';
import VisibilityOffIcon from '@mui/icons-material/VisibilityOff';
import axios from '../utils/axios';

function DeleteManager() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [camps, setCamps] = useState([]);
  const [registrations, setRegistrations] = useState([]);
  const [users, setUsers] = useState([]);
  const [doctorExams, setDoctorExams] = useState([]);
  
  const [deleteCampDialog, setDeleteCampDialog] = useState(false);
  const [deleteRegistrationDialog, setDeleteRegistrationDialog] = useState(false);
  const [deleteUserDialog, setDeleteUserDialog] = useState(false);
  const [deleteDoctorExamDialog, setDeleteDoctorExamDialog] = useState(false);
  
  const [deleteSuccess, setDeleteSuccess] = useState('');
  const [deleteError, setDeleteError] = useState('');
  const [adminPassword, setAdminPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [passwordError, setPasswordError] = useState('');
  const [pendingDelete, setPendingDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);
  
  // Search states
  const [campSearch, setCampSearch] = useState('');
  const [registrationSearch, setRegistrationSearch] = useState('');
  const [userSearch, setUserSearch] = useState('');
  const [examSearch, setExamSearch] = useState('');
  
  // Confirmation dialog states
  const [confirmDialog, setConfirmDialog] = useState(false);
  const [confirmMessage, setConfirmMessage] = useState('');
  const [confirmAction, setConfirmAction] = useState(null);
  const [passwordDialog, setPasswordDialog] = useState(false);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [campsData, registrationsData, usersData, doctorExamsData] = await Promise.all([
        axios.get('/camps'),
        axios.get('/registrations'),
        axios.get('/users'),
        axios.get('/doctor-exams')
      ]);

      setCamps(campsData.data || []);
      setRegistrations(registrationsData.data || []);
      setUsers(usersData.data || []);
      setDoctorExams(doctorExamsData.data || []);
    } catch (err) {
      console.error('Error fetching data:', err);
    }
  };

  // Handle confirmation dialog
  const handleConfirmDelete = (message, actionFn) => {
    setConfirmMessage(message);
    setConfirmAction(() => async (password) => {
      await actionFn(password);
    });
    setConfirmDialog(true);
  };

  const handleConfirmClose = () => {
    setConfirmDialog(false);
    setPasswordDialog(false);
    setConfirmMessage('');
    setConfirmAction(null);
    setAdminPassword('');
    setPasswordError('');
  };

  const handleConfirmProceed = () => {
    setConfirmDialog(false);
    setAdminPassword(''); // Clear password field
    setPasswordError('');
    setShowPassword(false);
    setPasswordDialog(true);
  };

  const handlePasswordConfirm = async () => {
    if (!adminPassword || adminPassword.trim() === '') {
      setPasswordError('Password is required');
      return;
    }
    
    if (confirmAction) {
      await confirmAction(adminPassword);
    }
  };

  const handleDeleteCamp = async (campId, password) => {
    const pwd = password || adminPassword;
    if (!pwd) {
      setPasswordError('Admin password is required to delete camps');
      return;
    }
    
    setDeleting(true);
    try {
      await axios.delete(`/camps/${campId}`, {
        headers: { 'X-Admin-Password': pwd },
        timeout: 30000 // 30 seconds timeout for delete operations
      });
      setDeleteSuccess('Camp deleted successfully!');
      setAdminPassword('');
      setPasswordError('');
      setPendingDelete(null);
      setConfirmAction(null);
      setPasswordDialog(false);
      fetchData();
      setTimeout(() => setDeleteSuccess(''), 3000);
    } catch (err) {
      if (err.code === 'ECONNABORTED') {
        setDeleteError('Request timeout. Please check if the server is running and try again.');
        setPasswordError('Request timed out');
      } else if (err.response?.status === 404) {
        setDeleteError('Camp not found. It may have been already deleted.');
        setPasswordDialog(false);
        setAdminPassword('');
        setConfirmAction(null);
        fetchData(); // Refresh the list
      } else {
        setDeleteError(err.response?.data?.message || 'Failed to delete camp. Check your password.');
        setPasswordError('Invalid password or error occurred');
      }
      setTimeout(() => setDeleteError(''), 5000);
    } finally {
      setDeleting(false);
    }
  };

  const handleDeleteRegistration = async (registrationId, password) => {
    const pwd = password || adminPassword;
    if (!pwd) {
      setPasswordError('Admin password is required to delete registrations');
      return;
    }
    
    setDeleting(true);
    try {
      await axios.delete(`/registrations/${registrationId}`, {
        headers: { 'X-Admin-Password': pwd },
        timeout: 30000
      });
      setDeleteSuccess('Registration deleted successfully!');
      setAdminPassword('');
      setPasswordError('');
      setRegistrationSearch('');
      setPendingDelete(null);
      setConfirmAction(null);
      setPasswordDialog(false);
      fetchData();
      setTimeout(() => setDeleteSuccess(''), 3000);
    } catch (err) {
      if (err.code === 'ECONNABORTED') {
        setDeleteError('Delete operation timed out. Please check if the registration was deleted and refresh the page.');
      } else if (err.response?.status === 404) {
        setDeleteError('Registration not found. It may have already been deleted. Refreshing data...');
        fetchData();
      } else if (err.response?.status === 401) {
        setDeleteError('Invalid password. Please try again.');
        setPasswordError('Invalid password');
      } else {
        setDeleteError(err.response?.data?.message || 'Failed to delete registration. Check your password.');
        setPasswordError('Invalid password or error occurred');
      }
      setTimeout(() => setDeleteError(''), 5000);
    } finally {
      setDeleting(false);
    }
  };

  const handleDeleteUser = async (userId, password) => {
    const pwd = password || adminPassword;
    if (!pwd) {
      setPasswordError('Admin password is required to delete users');
      return;
    }
    
    setDeleting(true);
    try {
      await axios.delete(`/users/${userId}`, {
        headers: { 'X-Admin-Password': pwd },
        timeout: 30000
      });
      setDeleteSuccess('User deleted successfully!');
      setAdminPassword('');
      setPasswordError('');
      setPendingDelete(null);
      setConfirmAction(null);
      setPasswordDialog(false);
      fetchData();
      setTimeout(() => setDeleteSuccess(''), 3000);
    } catch (err) {
      if (err.code === 'ECONNABORTED') {
        setDeleteError('Delete operation timed out. Please check if the user was deleted and refresh the page.');
      } else if (err.response?.status === 404) {
        setDeleteError('User not found. It may have already been deleted. Refreshing data...');
        fetchData();
      } else if (err.response?.status === 401) {
        setDeleteError('Invalid password. Please try again.');
        setPasswordError('Invalid password');
      } else {
        setDeleteError(err.response?.data?.message || 'Failed to delete user. Check your password.');
        setPasswordError('Invalid password or error occurred');
      }
      setTimeout(() => setDeleteError(''), 5000);
    } finally {
      setDeleting(false);
    }
  };

  const handleDeleteDoctorExam = async (examId, password) => {
    const pwd = password || adminPassword;
    if (!pwd) {
      setPasswordError('Admin password is required to delete doctor examinations');
      return;
    }
    
    setDeleting(true);
    try {
      await axios.delete(`/doctor-exams/${examId}`, {
        headers: { 'X-Admin-Password': pwd },
        timeout: 30000
      });
      setDeleteSuccess('Doctor examination deleted successfully!');
      setAdminPassword('');
      setPasswordError('');
      setPendingDelete(null);
      setConfirmAction(null);
      setPasswordDialog(false);
      fetchData();
      setTimeout(() => setDeleteSuccess(''), 3000);
    } catch (err) {
      if (err.code === 'ECONNABORTED') {
        setDeleteError('Delete operation timed out. Please check if the examination was deleted and refresh the page.');
      } else if (err.response?.status === 404) {
        setDeleteError('Doctor examination not found. It may have already been deleted. Refreshing data...');
        fetchData();
      } else if (err.response?.status === 401) {
        setDeleteError('Invalid password. Please try again.');
        setPasswordError('Invalid password');
      } else {
        setDeleteError(err.response?.data?.message || 'Failed to delete doctor examination. Check your password.');
        setPasswordError('Invalid password or error occurred');
      }
      setTimeout(() => setDeleteError(''), 5000);
    } finally {
      setDeleting(false);
    }
  };

  // Filter functions
  const filteredCamps = camps.filter(camp => {
    const campDate = new Date(camp.camp_date);
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const isUpcoming = campDate >= today;
    
    // Only show upcoming camps for deletion
    if (!isUpcoming) return false;
    
    // Apply search filter
    return camp.camp_name?.toLowerCase().includes(campSearch.toLowerCase()) ||
      camp.area?.toLowerCase().includes(campSearch.toLowerCase()) ||
      camp.district?.toLowerCase().includes(campSearch.toLowerCase());
  });

  const filteredRegistrations = registrations.filter(reg =>
    `${reg.first_name} ${reg.last_name}`.toLowerCase().includes(registrationSearch.toLowerCase()) ||
    reg.opd_number?.toLowerCase().includes(registrationSearch.toLowerCase()) ||
    reg.mobile?.includes(registrationSearch)
  );

  const filteredUsers = users.filter(user =>
    user.username?.toLowerCase().includes(userSearch.toLowerCase()) ||
    user.email?.toLowerCase().includes(userSearch.toLowerCase()) ||
    user.role?.toLowerCase().includes(userSearch.toLowerCase()) ||
    user.role_name?.toLowerCase().includes(userSearch.toLowerCase())
  );

  const filteredDoctorExams = doctorExams.filter(exam =>
    exam.patient_name?.toLowerCase().includes(examSearch.toLowerCase()) ||
    exam.opd_number?.toLowerCase().includes(examSearch.toLowerCase()) ||
    exam.via_result?.toLowerCase().includes(examSearch.toLowerCase())
  );

  const deleteOptions = [
    {
      title: 'Delete Camps',
      description: `Remove cancelled or outdated camps (${filteredCamps.length} available)`,
      icon: <CampIcon sx={{ fontSize: 50 }} />,
      onClick: () => setDeleteCampDialog(true),
      gradient: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
      count: filteredCamps.length
    },
    {
      title: 'Delete Users',
      description: `Remove inactive or duplicate users (${filteredUsers.length} available)`,
      icon: <ManageAccountsIcon sx={{ fontSize: 50 }} />,
      onClick: () => setDeleteUserDialog(true),
      gradient: 'linear-gradient(135deg, #43e97b 0%, #38f9d7 100%)',
      count: filteredUsers.length
    },
    {
      title: 'Delete Registrations',
      description: `Remove invalid or duplicate registrations (${filteredRegistrations.length} available)`,
      icon: <PeopleIcon sx={{ fontSize: 50 }} />,
      onClick: () => setDeleteRegistrationDialog(true),
      gradient: 'linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)',
      count: filteredRegistrations.length
    },
    {
      title: 'Delete Doctor Exams',
      description: `Remove incorrect or duplicate examinations (${filteredDoctorExams.length} available)`,
      icon: <LocalHospitalIcon sx={{ fontSize: 50 }} />,
      onClick: () => setDeleteDoctorExamDialog(true),
      gradient: 'linear-gradient(135deg, #f093fb 0%, #f5576c 100%)',
      count: filteredDoctorExams.length
    }
  ];

  return (
    <Box sx={{ 
      minHeight: '100vh',
      background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
      py: 4,
      px: 2
    }}>
      <Container maxWidth="xl">
        {/* Header */}
        <Fade in timeout={600}>
          <Box sx={{ mb: 4 }}>
            <Button
              startIcon={<ArrowBackIcon />}
              onClick={() => navigate('/admin')}
              sx={{
                color: 'white',
                mb: 2,
                '&:hover': {
                  backgroundColor: 'rgba(255,255,255,0.1)'
                }
              }}
            >
              Back to Dashboard
            </Button>
            <Box sx={{ textAlign: 'center' }}>
              <Typography 
                variant="h3" 
                sx={{ 
                  color: 'white',
                  fontWeight: 700,
                  textShadow: '0 2px 10px rgba(0,0,0,0.2)',
                  mb: 1
                }}
              >
                Delete Manager
              </Typography>
              <Typography 
                variant="h6" 
                sx={{ 
                  color: 'rgba(255,255,255,0.95)',
                  fontWeight: 400
                }}
              >
                Manage and remove data from the system
              </Typography>
            </Box>
          </Box>
        </Fade>

        {/* Success/Error Messages */}
        {deleteSuccess && (
          <Fade in>
            <Alert 
              severity="success" 
              sx={{ 
                mb: 3,
                borderRadius: 2,
                boxShadow: `0 4px 20px ${alpha('#000', 0.15)}`
              }}
            >
              {deleteSuccess}
            </Alert>
          </Fade>
        )}

        {deleteError && (
          <Fade in>
            <Alert 
              severity="error" 
              sx={{ 
                mb: 3,
                borderRadius: 2,
                boxShadow: `0 4px 20px ${alpha('#000', 0.15)}`
              }}
            >
              {deleteError}
            </Alert>
          </Fade>
        )}

        {/* Delete Options Cards */}
        <Grid container spacing={3} sx={{ flexWrap: { md: 'nowrap' } }}>
          {deleteOptions.map((option, index) => (
            <Grow in timeout={800 + index * 200} key={option.title}>
              <Grid item xs={12} sm={6} md="auto" sx={{ flex: { md: '1 1 0' }, minWidth: { md: 0 } }}>
                <Card
                  elevation={0}
                  onClick={option.onClick}
                  sx={{
                    height: '100%',
                    borderRadius: 4,
                    cursor: 'pointer',
                    background: 'rgba(255, 255, 255, 0.95)',
                    backdropFilter: 'blur(10px)',
                    transition: 'all 0.3s ease-in-out',
                    '&:hover': {
                      transform: 'translateY(-8px) scale(1.02)',
                      boxShadow: '0 16px 32px rgba(0,0,0,0.15)',
                    }
                  }}
                >
                  <CardContent sx={{ p: 3, textAlign: 'center' }}>
                    <Box
                      sx={{
                        width: 80,
                        height: 80,
                        borderRadius: 3,
                        background: option.gradient,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        mb: 2,
                        mx: 'auto',
                        color: 'white',
                      }}
                    >
                      {option.icon}
                    </Box>
                    <Typography variant="h5" fontWeight={700} gutterBottom>
                      {option.title}
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      {option.description}
                    </Typography>
                  </CardContent>
                </Card>
              </Grid>
            </Grow>
          ))}
        </Grid>
      </Container>

      {/* Delete Camp Dialog */}
      <Dialog
        open={deleteCampDialog}
        onClose={() => {
          setDeleteCampDialog(false);
          setAdminPassword('');
          setPasswordError('');
        }}
        maxWidth="md"
        fullWidth
      >
        <DialogTitle sx={{ background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)', color: 'white' }}>
          Delete Camps
        </DialogTitle>
        <DialogContent sx={{ mt: 2 }}>
          <Typography variant="body1" sx={{ mb: 2 }}>
            Select upcoming camps to delete. Warning: This will also delete all registrations associated with the camp.
            <br />
            <Typography component="span" variant="body2" color="text.secondary" sx={{ fontStyle: 'italic' }}>
              Note: Only upcoming camps can be deleted. Past camps are archived and cannot be removed.
            </Typography>
          </Typography>
          
          <TextField
            fullWidth
            placeholder="Search camps by name, area, or district..."
            value={campSearch}
            onChange={(e) => setCampSearch(e.target.value)}
            sx={{ mb: 2 }}
            size="small"
          />
          
          <List>
            {filteredCamps.map((camp) => (
              <ListItem
                key={camp.camp_id}
                sx={{
                  border: '1px solid',
                  borderColor: alpha('#667eea', 0.2),
                  borderRadius: 2,
                  mb: 1,
                  '&:hover': { background: alpha('#667eea', 0.05) }
                }}
              >
                <ListItemText
                  primary={camp.camp_name}
                  secondary={`${camp.area}, ${camp.district} - ${new Date(camp.camp_date).toLocaleDateString()}`}
                />
                <Tooltip title="Delete this camp">
                  <IconButton
                    edge="end"
                    color="error"
                    onClick={() => {
                      handleConfirmDelete(
                        `Are you sure you want to delete "${camp.camp_name}"? This will also delete all associated registrations.`,
                        (password) => handleDeleteCamp(camp.camp_id, password)
                      );
                    }}
                  >
                    <DeleteIcon />
                  </IconButton>
                </Tooltip>
              </ListItem>
            ))}
          </List>
          {filteredCamps.length === 0 && (
            <Typography variant="body2" color="text.secondary" sx={{ textAlign: 'center', py: 4 }}>
              {campSearch ? 'No upcoming camps found matching your search.' : 'No upcoming camps available to delete.'}
            </Typography>
          )}
        </DialogContent>
        <DialogActions sx={{ p: 2 }}>
          <Button onClick={() => {
            setDeleteCampDialog(false);
            setAdminPassword('');
            setPasswordError('');
          }}>Close</Button>
        </DialogActions>
      </Dialog>

      {/* Delete Registration Dialog */}
      <Dialog
        open={deleteRegistrationDialog}
        onClose={() => {
          setDeleteRegistrationDialog(false);
          setAdminPassword('');
          setPasswordError('');
        }}
        maxWidth="md"
        fullWidth
      >
        <DialogTitle sx={{ background: 'linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)', color: 'white' }}>
          Delete Registrations
        </DialogTitle>
        <DialogContent sx={{ mt: 2 }}>
          <Typography variant="body1" sx={{ mb: 2 }}>
            Select registrations to delete.
          </Typography>
          
          <TextField
            fullWidth
            placeholder="Search by patient name, OPD number, or mobile..."
            value={registrationSearch}
            onChange={(e) => setRegistrationSearch(e.target.value)}
            sx={{ mb: 2 }}
            size="small"
          />
          
          <List sx={{ maxHeight: 400, overflow: 'auto' }}>
            {filteredRegistrations.map((reg) => (
              <ListItem
                key={reg.registration_id}
                sx={{
                  border: '1px solid',
                  borderColor: alpha('#4facfe', 0.2),
                  borderRadius: 2,
                  mb: 1,
                  '&:hover': { background: alpha('#4facfe', 0.05) }
                }}
              >
                <ListItemText
                  primary={`${reg.first_name} ${reg.last_name}`}
                  secondary={`OPD: ${reg.opd_number || 'N/A'} | Mobile: ${reg.mobile}`}
                />
                <Tooltip title="Delete this registration">
                  <IconButton
                    edge="end"
                    color="error"
                    onClick={() => {
                      handleConfirmDelete(
                        `Are you sure you want to delete registration for "${reg.first_name} ${reg.last_name}"?`,
                        (password) => handleDeleteRegistration(reg.registration_id, password)
                      );
                    }}
                  >
                    <DeleteIcon />
                  </IconButton>
                </Tooltip>
              </ListItem>
            ))}
          </List>
          {filteredRegistrations.length === 0 && (
            <Typography variant="body2" color="text.secondary" sx={{ textAlign: 'center', py: 4 }}>
              {registrationSearch ? 'No registrations found matching your search.' : 'No registrations available to delete.'}
            </Typography>
          )}
        </DialogContent>
        <DialogActions sx={{ p: 2 }}>
          <Button onClick={() => {
            setDeleteRegistrationDialog(false);
            setAdminPassword('');
            setPasswordError('');
          }}>Close</Button>
        </DialogActions>
      </Dialog>

      {/* Delete User Dialog */}
      <Dialog
        open={deleteUserDialog}
        onClose={() => {
          setDeleteUserDialog(false);
          setAdminPassword('');
          setPasswordError('');
        }}
        maxWidth="md"
        fullWidth
      >
        <DialogTitle sx={{ background: 'linear-gradient(135deg, #43e97b 0%, #38f9d7 100%)', color: 'white' }}>
          Delete Users
        </DialogTitle>
        <DialogContent sx={{ mt: 2 }}>
          <Typography variant="body1" sx={{ mb: 2 }}>
            Select users to delete. Warning: Be careful not to delete active admin users.
          </Typography>
          
          <TextField
            fullWidth
            placeholder="Search by username, email, or role..."
            value={userSearch}
            onChange={(e) => setUserSearch(e.target.value)}
            sx={{ mb: 2 }}
            size="small"
          />
          
          <List sx={{ maxHeight: 400, overflow: 'auto' }}>
            {filteredUsers.map((user) => (
              <ListItem
                key={user.user_id}
                sx={{
                  border: '1px solid',
                  borderColor: alpha('#43e97b', 0.2),
                  borderRadius: 2,
                  mb: 1,
                  '&:hover': { background: alpha('#43e97b', 0.05) }
                }}
              >
                <ListItemText
                  primary={user.username}
                  secondary={`Role: ${user.role || user.role_name || 'N/A'} | Email: ${user.email || 'N/A'}`}
                />
                <Tooltip title="Delete this user">
                  <IconButton
                    edge="end"
                    color="error"
                    onClick={() => {
                      handleConfirmDelete(
                        `Are you sure you want to delete user "${user.username}"?`,
                        (password) => handleDeleteUser(user.user_id, password)
                      );
                    }}
                  >
                    <DeleteIcon />
                  </IconButton>
                </Tooltip>
              </ListItem>
            ))}
          </List>
          {filteredUsers.length === 0 && (
            <Typography variant="body2" color="text.secondary" sx={{ textAlign: 'center', py: 4 }}>
              {userSearch ? 'No users found matching your search.' : 'No users available to delete.'}
            </Typography>
          )}
        </DialogContent>
        <DialogActions sx={{ p: 2 }}>
          <Button onClick={() => {
            setDeleteUserDialog(false);
            setAdminPassword('');
            setPasswordError('');
          }}>Close</Button>
        </DialogActions>
      </Dialog>

      {/* Delete Doctor Exam Dialog */}
      <Dialog
        open={deleteDoctorExamDialog}
        onClose={() => {
          setDeleteDoctorExamDialog(false);
          setAdminPassword('');
          setPasswordError('');
        }}
        maxWidth="md"
        fullWidth
      >
        <DialogTitle sx={{ background: 'linear-gradient(135deg, #f093fb 0%, #f5576c 100%)', color: 'white' }}>
          Delete Doctor Examinations
        </DialogTitle>
        <DialogContent sx={{ mt: 2 }}>
          <Typography variant="body1" sx={{ mb: 2 }}>
            Select doctor examinations to delete.
          </Typography>
          
          <TextField
            fullWidth
            placeholder="Search by patient name, OPD number, or VIA result..."
            value={examSearch}
            onChange={(e) => setExamSearch(e.target.value)}
            sx={{ mb: 2 }}
            size="small"
          />
          
          <List sx={{ maxHeight: 400, overflow: 'auto' }}>
            {filteredDoctorExams.map((exam) => (
              <ListItem
                key={exam.doctor_exam_id}
                sx={{
                  border: '1px solid',
                  borderColor: alpha('#f093fb', 0.2),
                  borderRadius: 2,
                  mb: 1,
                  '&:hover': { background: alpha('#f093fb', 0.05) }
                }}
              >
                <ListItemText
                  primary={`Patient: ${exam.patient_name || 'Unknown'} (OPD: ${exam.opd_number || 'N/A'})`}
                  secondary={`VIA Result: ${exam.via_result || 'N/A'} | Recorded by: ${exam.recorded_by || 'Unknown'} | Date: ${exam.created_at ? new Date(exam.created_at).toLocaleDateString() : 'N/A'}`}
                />
                <Tooltip title="Delete this examination">
                  <IconButton
                    edge="end"
                    color="error"
                    onClick={() => {
                      handleConfirmDelete(
                        `Are you sure you want to delete this examination for patient "${exam.patient_name || 'Unknown'}"?`,
                        (password) => handleDeleteDoctorExam(exam.doctor_exam_id, password)
                      );
                    }}
                  >
                    <DeleteIcon />
                  </IconButton>
                </Tooltip>
              </ListItem>
            ))}
          </List>
          {filteredDoctorExams.length === 0 && (
            <Typography variant="body2" color="text.secondary" sx={{ textAlign: 'center', py: 4 }}>
              {examSearch ? 'No doctor examinations found matching your search.' : 'No doctor examinations available to delete.'}
            </Typography>
          )}
        </DialogContent>
        <DialogActions sx={{ p: 2 }}>
          <Button onClick={() => {
            setDeleteDoctorExamDialog(false);
            setAdminPassword('');
            setPasswordError('');
          }}>Close</Button>
        </DialogActions>
      </Dialog>
      
      {/* Confirmation Dialog with Password */}
      <Dialog
        open={confirmDialog}
        onClose={handleConfirmClose}
        maxWidth="sm"
        fullWidth
        PaperProps={{
          sx: {
            borderRadius: 3,
            background: 'linear-gradient(135deg, rgba(255,255,255,0.95) 0%, rgba(255,255,255,1) 100%)',
          }
        }}
      >
        <DialogTitle 
          sx={{ 
            background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
            color: 'white',
            pb: 2,
            pt: 2
          }}
        >
          Confirm Deletion
        </DialogTitle>
        <DialogContent sx={{ mt: 3, pb: 2 }}>
          <Alert severity="warning" sx={{ mb: 3, borderRadius: 2 }}>
            {confirmMessage}
          </Alert>
          
          <Typography variant="body1" sx={{ mb: 2, fontWeight: 600, color: '#667eea', textAlign: 'center' }}>
            Are you sure you want to proceed?
          </Typography>
        </DialogContent>
        <DialogActions sx={{ p: 3, pt: 1, justifyContent: 'center' }}>
          <Button 
            onClick={handleConfirmClose}
            variant="outlined"
            sx={{ 
              borderRadius: 2,
              px: 4,
              py: 1.5,
              fontSize: '1rem',
              fontWeight: 600,
              borderColor: '#999',
              color: '#666',
              '&:hover': {
                borderColor: '#666',
                background: alpha('#000', 0.05)
              }
            }}
          >
            No
          </Button>
          <Button 
            onClick={handleConfirmProceed}
            variant="contained"
            sx={{ 
              borderRadius: 2,
              px: 4,
              py: 1.5,
              fontSize: '1rem',
              fontWeight: 600,
              background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
              '&:hover': {
                background: 'linear-gradient(135deg, #5568d3 0%, #63398a 100%)',
              }
            }}
          >
            Yes
          </Button>
        </DialogActions>
      </Dialog>
      
      {/* Password Dialog */}
      <Dialog
        open={passwordDialog}
        onClose={handleConfirmClose}
        maxWidth="sm"
        fullWidth
        PaperProps={{
          sx: {
            borderRadius: 3,
            background: 'linear-gradient(135deg, rgba(255,255,255,0.95) 0%, rgba(255,255,255,1) 100%)',
          }
        }}
      >
        <DialogTitle 
          sx={{ 
            background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
            color: 'white',
            pb: 2,
            pt: 2
          }}
        >
          Enter Password
        </DialogTitle>
        <DialogContent sx={{ mt: 3, pb: 2 }}>
          <Typography variant="body1" sx={{ mb: 2, fontWeight: 600, color: '#667eea' }}>
            Enter your password ({user?.username}) to confirm:
          </Typography>
          
          <TextField
            fullWidth
            label={`Password for ${user?.username}`}
            type={showPassword ? 'text' : 'password'}
            value={adminPassword}
            onChange={(e) => {
              setAdminPassword(e.target.value);
              setPasswordError('');
            }}
            error={!!passwordError}
            helperText={passwordError}
            autoComplete="off"
            autoFocus
            inputProps={{
              'data-form-type': 'other',
              'data-lpignore': 'true'
            }}
            sx={{ 
              mb: 2,
              '& .MuiOutlinedInput-root': {
                height: 56,
                '&.Mui-focused fieldset': {
                  borderColor: '#667eea',
                  borderWidth: 2
                }
              }
            }}
            InputProps={{
              endAdornment: (
                <InputAdornment position="end">
                  <IconButton
                    onClick={() => setShowPassword(!showPassword)}
                    edge="end"
                  >
                    {showPassword ? <VisibilityOffIcon /> : <VisibilityIcon />}
                  </IconButton>
                </InputAdornment>
              ),
            }}
          />
        </DialogContent>
        <DialogActions sx={{ p: 3, pt: 1 }}>
          <Button 
            onClick={handleConfirmClose}
            variant="outlined"
            sx={{ 
              borderRadius: 2,
              px: 3,
              borderColor: '#999',
              color: '#666',
              '&:hover': {
                borderColor: '#666',
                background: alpha('#000', 0.05)
              }
            }}
          >
            Cancel
          </Button>
          <Button 
            onClick={handlePasswordConfirm}
            variant="contained"
            color="error"
            disabled={!adminPassword || deleting}
            startIcon={deleting ? <CircularProgress size={20} color="inherit" /> : null}
            sx={{ 
              borderRadius: 2,
              px: 3,
              background: 'linear-gradient(135deg, #f5576c 0%, #f093fb 100%)',
              '&:hover': {
                background: 'linear-gradient(135deg, #e04858 0%, #d983ea 100%)',
              },
              '&:disabled': {
                background: '#ccc',
              }
            }}
          >
            {deleting ? 'Deleting...' : 'Delete'}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}

export default DeleteManager;
