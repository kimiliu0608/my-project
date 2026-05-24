import { createContext, useState, useEffect, useContext } from "react";
import api from "@/lib/api";
import type { academicYear, user } from "@/type";

// 1. Create Context
const AuthContext = createContext<{
  user: user | null;
  setUser: React.Dispatch<React.SetStateAction<user | null>>;
  loading: boolean;
  year: academicYear | null;
}>({
  user: null,
  setUser: () => {},
  loading: true,
  year: null,
});

export const AuthProvider = ({ children }: { children: React.ReactNode }) => {
  const [user, setUser] = useState<user | null>(null);
  const [loading, setLoading] = useState(true); // <--- Vital for preventing "flicker"
  const [year, setYear] = useState<academicYear | null>(null);

  // 2. Check Auth on App Load
  useEffect(() => {
    const checkAuth = async () => {
      try {
        setLoading(true);
        // We blindly ask the backend: "Do I have a valid cookie?"
        const { data } = await api.get("/users/profile");
        setUser(data.user);
      } catch (error) {
        // If 401, it means no cookie or invalid token
        setUser(null);
        setYear(null);
        setLoading(false);
      }
    };

    const fetchYear = async () => {
      try {
        const { data: yearData } = await api.get("/academic-years/current");
        setYear(yearData);
        setLoading(false);
      } catch (error) {
        setYear(null);
        setLoading(false);
      } finally {
        setLoading(false);
      }
    };

    checkAuth();
    fetchYear();
  }, []);

  return (
    <AuthContext.Provider value={{ user, setUser, loading, year }}>
      {!loading && children} {/* Don't render App until we know auth status */}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
