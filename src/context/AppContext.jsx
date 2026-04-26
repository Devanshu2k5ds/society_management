import React, { createContext, useContext, useState } from 'react';

const AppContext = createContext();

export const AppContextProvider = ({ children }) => {
    const [isLogin, setIsLogin] = useState(false);
    const [showPassword, setShowPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);
    const [isRegistering, setIsRegistering] = useState(false);
    const [count, setCount] = useState(0);

    return (
        <AppContext.Provider value={{
            IsLogin: isLogin,
            setIsLogin,
            ShowPassword: showPassword,
            setShowPassword,
            ShowConfirmPassword: showConfirmPassword,
            setShowConfirmPassword,
            setIsRegistering,
            isRegistering,
            isLogin,
            count,
            setCount
        }}>
            {children}
        </AppContext.Provider>
    );
};

export const useAppContext = () => {
    const context = useContext(AppContext);
    if (!context) {
        throw new Error('useAppContext must be used within an AppProvider');
    }
    return context;
};

export default AppContext;
