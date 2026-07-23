import React, { createContext, useContext, useState, useEffect } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { datasetAPI } from '../services/api';
import { loginUser, registerUser, localLogout } from '../store/authSlice';

const AppContext = createContext();

export const AppProvider = ({ children }) => {
  const dispatch = useDispatch();
  const { user, accessToken: token, isAuthenticated } = useSelector((state) => state.auth);

  const [datasets, setDatasets] = useState([]);
  const [selectedDataset, setSelectedDataset] = useState(null);
  const [loading, setLoading] = useState(false);
  const [toast, setToast] = useState(null);

  useEffect(() => {
    if (isAuthenticated && token) {
      fetchDatasets();
    } else {
      setDatasets([]);
      setSelectedDataset(null);
    }
  }, [isAuthenticated, token]);

  const showToast = (message, type = 'info') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 4000);
  };

  const login = async (email, password) => {
    try {
      setLoading(true);
      const result = await dispatch(loginUser({ email, password }));
      if (loginUser.fulfilled.match(result)) {
        const userData = result.payload.user;
        showToast(`Welcome back, ${userData?.name || 'User'}!`, 'success');
        return true;
      } else {
        showToast(result.payload || 'Login failed', 'error');
        return false;
      }
    } catch (err) {
      showToast('An unexpected error occurred during login', 'error');
      return false;
    } finally {
      setLoading(false);
    }
  };

  const register = async (name, email, password, role) => {
    try {
      setLoading(true);
      const result = await dispatch(registerUser({ name, email, password, role }));
      if (registerUser.fulfilled.match(result)) {
        showToast('Account created successfully!', 'success');
        return true;
      } else {
        showToast(result.payload || 'Registration failed', 'error');
        return false;
      }
    } catch (err) {
      showToast('An unexpected error occurred during registration', 'error');
      return false;
    } finally {
      setLoading(false);
    }
  };

  const logout = () => {
    dispatch(localLogout());
    setSelectedDataset(null);
    setDatasets([]);
    showToast('Logged out successfully', 'info');
  };

  const fetchDatasets = async () => {
    try {
      setLoading(true);
      const res = await datasetAPI.getAll();
      const dsList = res.data.datasets || [];
      setDatasets(dsList);
      if (dsList.length > 0 && !selectedDataset) {
        setSelectedDataset(dsList[0]);
      }
    } catch (err) {
      console.error('Error fetching datasets:', err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <AppContext.Provider value={{
      user,
      token,
      datasets,
      selectedDataset,
      setSelectedDataset,
      loading,
      setLoading,
      toast,
      showToast,
      login,
      register,
      logout,
      fetchDatasets
    }}>
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => useContext(AppContext);
