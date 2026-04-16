import { useState, useEffect } from 'react';
import api from '../utils/api';

/**
 * Custom hook to fetch and manage property types
 */
export const usePropertyTypes = () => {
  const [propertyTypes, setPropertyTypes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchPropertyTypes();
  }, []);

  const fetchPropertyTypes = async () => {
    try {
      setLoading(true);
      const res = await api.get('/settings/property-types');
      if (res.data.success) {
        setPropertyTypes(res.data.data || []);
      }
    } catch (err) {
      console.error('Error fetching property types:', err);
      setError(err);
      // Fallback to default types if API fails
      setPropertyTypes([
        { value: 'pg', label: 'PG' },
        { value: 'hostel', label: 'Hostel' },
        { value: 'corporate_pg', label: 'Corporate PG' },
        { value: 'studio', label: 'Studio Apartment' }
      ]);
    } finally {
      setLoading(false);
    }
  };

  const getPropertyTypeLabel = (value) => {
    const type = propertyTypes.find(t => t.value === value);
    return type ? type.label : value.toUpperCase();
  };

  return {
    propertyTypes,
    loading,
    error,
    refetch: fetchPropertyTypes,
    getPropertyTypeLabel
  };
};

export default usePropertyTypes;
