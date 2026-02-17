"use client";
import React, { createContext, useContext, useState, useEffect } from "react";
import { useRouter } from "next/navigation";

interface User {
  id: string;
  email: string;
  username: string;
}

interface AuthContextType {
  user: User | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<void>;
  signup: (username: string, email: string, password: string) => Promise<void>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  useEffect(() => {
    // Check for active session
    const session = localStorage.getItem("pokemon_session");
    if (session) {
      setUser(JSON.parse(session));
    }
    setLoading(false);
  }, []);

  const login = async (email: string, password: string) => {
    // Simulate API delay
    await new Promise((resolve) => setTimeout(resolve, 800));

    const usersStr = localStorage.getItem("pokemon_users");
    const users = usersStr ? JSON.parse(usersStr) : [];
    
    // Simple demo auth: find user by email and password
    const foundUser = users.find(
      (u: any) => u.email === email && u.password === password
    );

    // Normalize inputs for robustness
    const normalizedEmail = email.toLowerCase().trim();
    const normalizedPassword = password.trim();

    if (normalizedEmail === "trainer@kanto.com" && normalizedPassword === "pikachu") {
        console.log("Demo login successful");
        const demoUser = { id: "demo-1", email: "trainer@kanto.com", username: "Ash Ketchum" };
        setUser(demoUser);
        localStorage.setItem("pokemon_session", JSON.stringify(demoUser));
        // Consistent cookie settings with regular login
        document.cookie = "session=true; path=/; max-age=86400; SameSite=Lax";
        return;
    }

    if (!foundUser) {
      throw new Error("Email ou mot de passe incorrect.");
    }

    const { password: _, ...userWithoutPass } = foundUser;
    console.log("Login successful for:", email);
    setUser(userWithoutPass);
    localStorage.setItem("pokemon_session", JSON.stringify(userWithoutPass));
    // Set a cookie that the middleware can read (Server Side)
    // Adding max-age=86400 (24h) and SameSite=Lax for persistence
    document.cookie = "session=true; path=/; max-age=86400; SameSite=Lax";
    console.log("Session cookie set.");
  };

  const signup = async (username: string, email: string, password: string) => {
    await new Promise((resolve) => setTimeout(resolve, 800));

    const usersStr = localStorage.getItem("pokemon_users");
    const users = usersStr ? JSON.parse(usersStr) : [];

    if (users.some((u: any) => u.email === email)) {
      throw new Error("Cet email est déjà utilisé.");
    }

    const newUser = {
      id: Date.now().toString(),
      username,
      email,
      password // storing plain text for local demo only
    };

    users.push(newUser);
    localStorage.setItem("pokemon_users", JSON.stringify(users));
    console.log("New user saved to localStorage. Total users:", users.length);

    // Auto login
    const { password: _, ...userWithoutPass } = newUser;
    setUser(userWithoutPass);
    localStorage.setItem("pokemon_session", JSON.stringify(userWithoutPass));
    // Set a cookie that the middleware can read (Server Side)
    document.cookie = "session=true; path=/; max-age=86400; SameSite=Lax";
    console.log("Signup complete, auto-login successful.");
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem("pokemon_session");
    document.cookie = "session=; path=/; expires=Thu, 01 Jan 1970 00:00:00 GMT";
    router.push("/login");
  };

  return (
    <AuthContext.Provider value={{ user, loading, login, signup, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}
