import React, { useContext } from 'react';
import { Navigate } from 'react-router-dom';
import { AuthContext } from '../../context/AuthContext';
import Loading from '../Loading/Loading.jsx';

const ProtectedRoute = ({ children, requiredUserType = null, allowedRoles = null }) => {
  const { user, userType, loading } = useContext(AuthContext);

  if (loading) {
    return <Loading />;
  }

  if (!user) {
    const wantsAdmin = (requiredUserType === 'admin') || (Array.isArray(allowedRoles) && allowedRoles.includes('admin'));
    const wantsPartner = (requiredUserType === 'partner') || (Array.isArray(allowedRoles) && allowedRoles.includes('partner'));
    const redirectTo = wantsAdmin ? '/admin/login' : wantsPartner ? '/partner-login' : '/login';
    return <Navigate to={redirectTo} replace />;
  }

  if (requiredUserType && userType !== requiredUserType) {
    return <Navigate to="/" replace />;
  }

  if (Array.isArray(allowedRoles) && allowedRoles.length > 0 && !allowedRoles.includes(userType)) {
    return <Navigate to="/" replace />;
  }

  return children;
};

export default ProtectedRoute;

