import { useState, useEffect } from 'react';
import api from '../utils/api';

/**
 * Custom hook to fetch and manage locations
 */
export const useLocations = () => {
  const [locations, setLocations] = useState({ cities: [], states: [], grouped: {}, all: [] });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchLocations();
  }, []);

  const fetchLocations = async () => {
    try {
      setLoading(true);
      const res = await api.get('/settings/locations');
      if (res.data.success) {
        setLocations(res.data.data || { cities: [], states: [], grouped: {}, all: [] });
      }
    } catch (err) {
      console.error('Error fetching locations:', err);
      setError(err);
      // Fallback to default locations if API fails
      setLocations({
        cities: ['Mumbai', 'Bangalore', 'Hyderabad', 'Pune', 'Nanded', 'Gurgaon', 'Nashik', 'Satara'],
        states: ['Maharashtra', 'Karnataka', 'Telangana', 'Haryana'],
        grouped: {},
        all: []
      });
    } finally {
      setLoading(false);
    }
  };

  return {
    locations,
    loading,
    error,
    refetch: fetchLocations
  };
};

export default useLocations;
