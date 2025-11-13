export const getUser = () => {
    const token = localStorage.getItem("token");
    const role = localStorage.getItem("role");
    if (!token) return null;
    return { token, role };
  };
  
  export const logout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("role");
  };
  