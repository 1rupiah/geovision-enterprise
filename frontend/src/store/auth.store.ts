import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import { immer } from 'zustand/middleware/immer';
import { User, AuthTokens, OrganizationMembership } from '@/types';
import { setAccessToken } from '@/lib/api-client';

interface AuthState {
  user: User | null;
  tokens: AuthTokens | null;
  organizations: OrganizationMembership[];
  currentOrganizationId: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  setAuth: (user: User, tokens: AuthTokens, organizations: OrganizationMembership[]) => void;
  setUser: (user: User) => void;
  setTokens: (tokens: AuthTokens) => void;
  setCurrentOrganization: (organizationId: string) => void;
  logout: () => void;
  getCurrentOrganization: () => OrganizationMembership | undefined;
  getCurrentRole: () => string | undefined;
}

export const useAuthStore = create<AuthState>()(
  persist(
    immer((set, get) => ({
      user: null,
      tokens: null,
      organizations: [],
      currentOrganizationId: null,
      isAuthenticated: false,
      isLoading: false,

      setAuth: (user, tokens, organizations) => {
        setAccessToken(tokens.accessToken);
        set((state) => {
          state.user = user;
          state.tokens = tokens;
          state.organizations = organizations;
          state.isAuthenticated = true;
          if (!state.currentOrganizationId && organizations.length > 0) {
            state.currentOrganizationId = organizations[0].organizationId;
          }
        });
        if (typeof window !== 'undefined') {
          localStorage.setItem('accessToken', tokens.accessToken);
          localStorage.setItem('refreshToken', tokens.refreshToken);
        }
      },

      setUser: (user) => {
        set((state) => { state.user = user; });
      },

      setTokens: (tokens) => {
        setAccessToken(tokens.accessToken);
        set((state) => { state.tokens = tokens; });
        if (typeof window !== 'undefined') {
          localStorage.setItem('accessToken', tokens.accessToken);
          localStorage.setItem('refreshToken', tokens.refreshToken);
        }
      },

      setCurrentOrganization: (organizationId) => {
        set((state) => { state.currentOrganizationId = organizationId; });
        if (typeof window !== 'undefined') {
          localStorage.setItem('currentOrganizationId', organizationId);
        }
      },

      logout: () => {
        setAccessToken(null);
        set((state) => {
          state.user = null;
          state.tokens = null;
          state.organizations = [];
          state.currentOrganizationId = null;
          state.isAuthenticated = false;
        });
        if (typeof window !== 'undefined') {
          localStorage.removeItem('accessToken');
          localStorage.removeItem('refreshToken');
          localStorage.removeItem('currentOrganizationId');
        }
      },

      getCurrentOrganization: () => {
        const { organizations, currentOrganizationId } = get();
        return organizations.find((o) => o.organizationId === currentOrganizationId);
      },

      getCurrentRole: () => {
        const currentOrg = get().getCurrentOrganization();
        return currentOrg?.role;
      },
    })),
    {
      name: 'geovision-auth',
      skipHydration: true,
      storage: createJSONStorage(() =>
        typeof window !== 'undefined' ? localStorage : {
          getItem: () => null,
          setItem: () => {},
          removeItem: () => {},
        }
      ),
      partialize: (state) => ({
        user: state.user,
        tokens: state.tokens,
        organizations: state.organizations,
        currentOrganizationId: state.currentOrganizationId,
        isAuthenticated: state.isAuthenticated,
      }),
      onRehydrateStorage: () => (state) => {
        if (state?.tokens?.accessToken) {
          setAccessToken(state.tokens.accessToken);
        }
      },
    },
  ),
);
