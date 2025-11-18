import React, { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import axios from '../utils/axios';

function RegistrationListSimple() {
  const { camp_id } = useParams();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [data, setData] = useState(null);

  useEffect(() => {
    console.log('RegistrationListSimple mounted');
    console.log('camp_id from params:', camp_id);
    
    const fetchData = async () => {
      try {
        console.log('Fetching from:', `/registrations/camp/${camp_id}`);
        const response = await axios.get(`/registrations/camp/${camp_id}`);
        console.log('Response:', response.data);
        setData(response.data);
        setLoading(false);
      } catch (err) {
        console.error('Error:', err);
        setError(err.message);
        setLoading(false);
      }
    };

    if (camp_id) {
      fetchData();
    } else {
      console.error('No camp_id in params!');
      setError('No camp_id provided');
      setLoading(false);
    }
  }, [camp_id]);

  if (loading) return <div style={{ padding: 20, color: 'white' }}>Loading...</div>;
  if (error) return <div style={{ padding: 20, color: 'red' }}>Error: {error}</div>;
  
  return (
    <div style={{ padding: 20, color: 'white' }}>
      <h1>Registration List - Camp #{camp_id}</h1>
      <p>Count: {data?.length || 0}</p>
      <pre>{JSON.stringify(data, null, 2)}</pre>
    </div>
  );
}

export default RegistrationListSimple;
