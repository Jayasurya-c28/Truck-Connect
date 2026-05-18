import React, { createContext, useContext, useState, useReducer } from "react";

const AppContext = createContext(null);

const initialState = {
  sidebarOpen: true,
  theme: "dark",
  notifications: [],
  unreadCount: 3,
  activeLoads: [],
  recentActivity: [],
  mapCenter: [20.5937, 78.9629],
};

function appReducer(state, action) {
  switch (action.type) {
    case "TOGGLE_SIDEBAR": return { ...state, sidebarOpen: !state.sidebarOpen };
    case "SET_THEME": return { ...state, theme: action.payload };
    case "ADD_NOTIFICATION": return { ...state, notifications: [action.payload, ...state.notifications], unreadCount: state.unreadCount + 1 };
    case "CLEAR_NOTIFICATIONS": return { ...state, notifications: [], unreadCount: 0 };
    case "SET_LOADS": return { ...state, activeLoads: action.payload };
    case "SET_MAP_CENTER": return { ...state, mapCenter: action.payload };
    default: return state;
  }
}

export function AppProvider({ children }) {
  const [state, dispatch] = useReducer(appReducer, initialState);
  const [modalState, setModalState] = useState({ open: false, type: null, data: null });

  const openModal = (type, data = null) => setModalState({ open: true, type, data });
  const closeModal = () => setModalState({ open: false, type: null, data: null });

  return (
    <AppContext.Provider value={{ state, dispatch, modalState, openModal, closeModal }}>
      {children}
    </AppContext.Provider>
  );
}

export const useApp = () => {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error("useApp must be used within AppProvider");
  return ctx;
};
