import React from 'react';
import CampList from './CampList';
import { Box, Button, alpha } from '@mui/material';
import { useAuth } from '../contexts/AuthContext';
import { useNavigate } from 'react-router-dom';
import AddIcon from '@mui/icons-material/Add';

function Camps() {
  const { user } = useAuth();
  const navigate = useNavigate();

  const handleAddCamp = () => {
    navigate('/camps/create');
  };

  return (
    <Box sx={{ p: 0 }}>
      <CampList addCampButton={
        user?.role === 'admin' ? (
          <Button 
            variant="contained" 
            startIcon={<AddIcon />}
            onClick={handleAddCamp}
            sx={{
              px: 4,
              py: 1.5,
              borderRadius: 3,
              textTransform: 'none',
              fontSize: '1rem',
              fontWeight: 700,
              background: 'linear-gradient(135deg, #1a1a2e 0%, #0f3460 100%)',
              boxShadow: `0 6px 20px ${alpha('#000', 0.3)}`,
              transition: 'all 0.3s ease',
              '&:hover': {
                background: 'linear-gradient(135deg, #0f3460 0%, #1a1a2e 100%)',
                transform: 'translateY(-2px)',
                boxShadow: `0 8px 25px ${alpha('#000', 0.4)}`,
              }
            }}
          >
            Add Camp
          </Button>
        ) : null
      } />
    </Box>
  );
}

export default Camps;
