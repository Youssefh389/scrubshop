import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";
import { supabase } from "./supabase";

type Profile = { id: string; name: string; phone: string };
type AdminProfile = { id: string; name: string; email: string };

type AuthContextType = {
  loading: boolean;
  customer: Profile | null;
  admin: AdminProfile | null;
  signUpCustomer: (
    name: string,
    phone: string,
    password: string,
  ) => Promise<{ error: string | null }>;
  signInCustomer: (
    phone: string,
    password: string,
  ) => Promise<{ error: string | null }>;
  signInAdmin: (
    email: string,
    password: string,
  ) => Promise<{ error: string | null }>;
  signOut: () => Promise<void>;
};

const AuthContext = createContext<AuthContextType>({
  loading: true,
  customer: null,
  admin: null,
  signUpCustomer: async () => ({ error: "not ready" }),
  signInCustomer: async () => ({ error: "not ready" }),
  signInAdmin: async () => ({ error: "not ready" }),
  signOut: async () => {},
});

export function useAuth() {
  return useContext(AuthContext);
}

// Customers never see or type an "email" — we build one internally
// from their phone number so we can reuse Supabase's secure auth.
function phoneToInternalEmail(phone: string): string {
  const digits = phone.replace(/\D/g, "");
  return `${digits}@scrubshop.customer`;
}

async function loadProfiles(
  userId: string,
): Promise<{ customer: Profile | null; admin: AdminProfile | null }> {
  const [{ data: profile }, { data: adminRow }] = await Promise.all([
    supabase
      .from("profiles")
      .select("id, name, phone")
      .eq("id", userId)
      .maybeSingle(),
    supabase
      .from("admins")
      .select("id, name, email")
      .eq("id", userId)
      .maybeSingle(),
  ]);
  return { customer: profile || null, admin: adminRow || null };
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [loading, setLoading] = useState(true);
  const [customer, setCustomer] = useState<Profile | null>(null);
  const [admin, setAdmin] = useState<AdminProfile | null>(null);

  useEffect(() => {
    let active = true;

    async function init() {
      const {
        data: { session },
      } = await supabase.auth.getSession();
      if (session?.user) {
        const { customer, admin } = await loadProfiles(session.user.id);
        if (active) {
          setCustomer(customer);
          setAdmin(admin);
        }
      }
      if (active) setLoading(false);
    }
    init();

    const { data: sub } = supabase.auth.onAuthStateChange(
      async (_event, session) => {
        if (session?.user) {
          const { customer, admin } = await loadProfiles(session.user.id);
          setCustomer(customer);
          setAdmin(admin);
        } else {
          setCustomer(null);
          setAdmin(null);
        }
      },
    );

    return () => {
      active = false;
      sub.subscription.unsubscribe();
    };
  }, []);

  const signUpCustomer: AuthContextType["signUpCustomer"] = async (
    name,
    phone,
    password,
  ) => {
    const email = phoneToInternalEmail(phone);
    const { data, error } = await supabase.auth.signUp({ email, password });
    if (error) {
      if (error.message.toLowerCase().includes("already registered")) {
        return {
          error: "رقم الهاتف ده مسجل بالفعل، جرّب تسجيل الدخول بدل كده.",
        };
      }
      return { error: "حصل خطأ أثناء إنشاء الحساب، حاول تاني." };
    }
    if (data.user) {
      const { error: profileError } = await supabase
        .from("profiles")
        .insert({ id: data.user.id, name, phone });
      if (profileError) return { error: "حصل خطأ أثناء حفظ بياناتك." };
      setCustomer({ id: data.user.id, name, phone });
    }
    return { error: null };
  };

  const signInCustomer: AuthContextType["signInCustomer"] = async (
    phone,
    password,
  ) => {
    const email = phoneToInternalEmail(phone);
    const { error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });
    if (error) return { error: "رقم الهاتف أو كلمة السر غير صحيحة." };
    return { error: null };
  };

  const signInAdmin: AuthContextType["signInAdmin"] = async (
    email,
    password,
  ) => {
    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });
    if (error) return { error: "البريد أو كلمة السر غير صحيحة." };
    if (data.user) {
      const { data: adminRow } = await supabase
        .from("admins")
        .select("id, name, email")
        .eq("id", data.user.id)
        .maybeSingle();
      if (!adminRow) {
        await supabase.auth.signOut();
        return { error: "هذا الحساب غير مصرّح له بالدخول للإدارة." };
      }
      setAdmin(adminRow);
    }
    return { error: null };
  };

  const signOut = async () => {
    await supabase.auth.signOut();
    setCustomer(null);
    setAdmin(null);
  };

  return (
    <AuthContext.Provider
      value={{
        loading,
        customer,
        admin,
        signUpCustomer,
        signInCustomer,
        signInAdmin,
        signOut,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}
