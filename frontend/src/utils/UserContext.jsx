/*import { createContext, useContext, useState, useEffect } from "react";
import { jwtDecode } from "jwt-decode";

const UserContext = createContext();

export const UserProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem("token");
    if (token) {
      try {
        const decodedToken = jwtDecode(token);
        const currentTime = Date.now() / 1000;

        if (decodedToken.exp < currentTime) {
          localStorage.removeItem("token");
          setUser(null);
        } else {
          setUser({ email: decodedToken.sub, role: decodedToken.role });
        }
      } catch (err) {
        localStorage.removeItem("token");
        setUser(null);
      }
    }
    setIsLoading(false);
  }, []);

  const login = (token) => {
    localStorage.setItem("token", JSON.stringify(token));
    const decodedToken = jwtDecode(token);
    setUser({ email: decodedToken.sub, role: decodedToken.role });
  };

  const logout = () => {
    localStorage.removeItem("token");
    setUser(null);
  };

  return (
    <UserContext.Provider value={{ user, setUser, login, logout, isLoading }}>
      {children}
    </UserContext.Provider>
  );
};

export const useUser = () => useContext(UserContext);*/

import { createContext, useContext, useState, useEffect } from "react";
import { jwtDecode } from "jwt-decode";

const UserContext = createContext();

export const UserProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  // Funkcija za čitanje ID-a iz Local Storagea
  const getUserIdFromStorage = () => {
    // Uzimamo ID koji je pohranjen u Login.jsx
    return localStorage.getItem("userId"); 
  };

  useEffect(() => {
    const tokenString = localStorage.getItem("token");
    const userId = getUserIdFromStorage();

    if (tokenString) {
      try {
        // Moramo parsirati token ako je spremljen kao JSON string (kao u Login.jsx)
        const token = JSON.parse(tokenString);
        const decodedToken = jwtDecode(token);
        const currentTime = Date.now() / 1000;

        if (decodedToken.exp < currentTime) {
          // Token je istekao
          localStorage.removeItem("token");
          localStorage.removeItem("userId"); // Uklanjamo i ID
          setUser(null);
        } else {
          // Token je važeći, postavlja se user objekat sa svim ključnim poljima
          setUser({ 
            id: userId, // Dodajemo ID
            email: decodedToken.sub, 
            role: decodedToken.role,
            token: token, // Dodajemo i token
          });
        }
      } catch (err) {
        // Greška pri dekodiranju/parsiranju
        console.error("Greška pri parsiranju tokena:", err);
        localStorage.removeItem("token");
        localStorage.removeItem("userId"); // Uklanjamo i ID
        setUser(null);
      }
    }
    setIsLoading(false);
  }, []);

  // Funkcija za prijavu: Prima kompletan user objekat, uključujući ID (koji dolazi iz Login.jsx)
  const login = (userData) => {
    // Spremanje tokena i ID-a u localStorage (kao što radi Login.jsx)
    localStorage.setItem("token", JSON.stringify(userData.token));
    localStorage.setItem("userId", userData.id);

    // Postavljanje Contexta
    setUser({
      id: userData.id,
      email: userData.email,
      role: userData.role,
      token: userData.token,
    });
  };

  const logout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("userId"); // Ključno: Uklanjamo ID
    setUser(null);
  };

  return (
    <UserContext.Provider value={{ user, setUser, login, logout, isLoading }}>
      {children}
    </UserContext.Provider>
  );
};

export const useUser = () => useContext(UserContext);
