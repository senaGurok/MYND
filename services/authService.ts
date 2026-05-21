
import { User, UserProfile, UserPermissions, UserRole } from '../types';
import { logService } from './logService';
import { storageService } from './storageService';

const DEFAULT_PERMISSIONS: UserPermissions = {
  canUseGodMode: false,
  canUseCouncil: false,
  canUseVertex: false,
  allowedModels: ['m1', 'm2'], 
  canManageSettings: false
};

const ADMIN_PERMISSIONS: UserPermissions = {
  canUseGodMode: true,
  canUseCouncil: true,
  canUseVertex: true,
  allowedModels: ['*'], 
  canManageSettings: true,
  canCreatePersonas: true
};

const SENA_PERMISSIONS: UserPermissions = {
  ...ADMIN_PERMISSIONS, 
  canCreatePersonas: true
};

// ACADEMIC PERMISSIONS (High access, standard visuals)
const ACADEMIC_PERMISSIONS: UserPermissions = {
  canUseGodMode: true,
  canUseCouncil: true,
  canUseVertex: true,
  allowedModels: ['*'],
  canManageSettings: true,
  canCreatePersonas: true
};

// Initial Admin Seed
const SEED_ADMIN: User = {
  id: 'admin_001',
  username: 'xstana',
  passwordHash: 'Eclipsedevel0pers!', 
  role: 'admin',
  tier: 'architect',
  permissions: ADMIN_PERMISSIONS,
  isApproved: true,
  createdAt: Date.now(),
  profile: { displayName: 'XStana' }
};

// New Admin Seed (x/x)
const SEED_X: User = {
  id: 'admin_x',
  username: 'x',
  passwordHash: 'x',
  role: 'admin',
  tier: 'architect',
  permissions: ADMIN_PERMISSIONS,
  isApproved: true,
  createdAt: Date.now(),
  profile: { displayName: 'Admin X' }
};

// Special User "Sena"
const SEED_SENA: User = {
    id: 'sena_001',
    username: 'Sena',
    passwordHash: 'S2002gem.',
    role: 's3na',
    tier: 'queen', 
    permissions: SENA_PERMISSIONS,
    isApproved: true,
    createdAt: Date.now(),
    preferences: {
        hasCompletedOnboarding: true,
        theme: 'rose', 
        language: 'tr',
        fontFamily: 'Playfair Display',
        bubbleStyle: 'glass'
    },
    profile: {
        displayName: 'Sena 💖',
        bio: 'The Queen'
    },
    accessTag: 'seraphim',
    nameEffect: 'glow',
    avatarBorderColor: '#ec4899'
};

// Special User "Tuna"
const SEED_TUNA: User = {
    id: 'tuna_001',
    username: 'Tuna',
    passwordHash: 'Tunas3152',
    role: 'admin',
    tier: 'architect',
    permissions: ADMIN_PERMISSIONS,
    isApproved: true,
    createdAt: Date.now(),
    preferences: {
        hasCompletedOnboarding: true,
        theme: 'midnight', 
        language: 'tr',
        fontFamily: 'JetBrains Mono', 
        bubbleStyle: 'cyber'
    },
    profile: {
        displayName: 'Tuna Orhan',
        bio: 'Kaosun Efendisi'
    },
    accessTag: 'quantum', 
    nameEffect: 'electric', 
    avatarBorderColor: '#3b82f6', 
    bubbleDecoration: 'lightning'
};

// --- SPECIAL USER: HOCA (ACADEMIC) ---
const SEED_HOCA: User = {
    id: 'hoca_001',
    username: 'hoca',
    passwordHash: 'hoca',
    role: 'academic',
    tier: 'architect',
    permissions: ACADEMIC_PERMISSIONS,
    isApproved: true,
    createdAt: Date.now(),
    // These are just INITIAL defaults. User can change them.
    preferences: {
        hasCompletedOnboarding: true,
        theme: 'main', 
        language: 'tr',
        fontFamily: 'Inter',
        bubbleStyle: 'modern'
    },
    profile: {
        displayName: 'Saygıdeğer Hocam',
        bio: 'Akademik Otorite'
    }
};

const enforceSuperAdmin = (user: User): User => {
    // Logic: Override ONLY permissions and core role data.
    // Preserve ALL visual preferences and profile data from the `user` object (which comes from storage).
    
    if (user.username.toLowerCase() === 'xstana') {
        return { ...user, role: 'admin', tier: 'architect', permissions: ADMIN_PERMISSIONS, isApproved: true };
    }
    if (user.username.toLowerCase() === 'x') {
        return { ...user, role: 'admin', tier: 'architect', permissions: ADMIN_PERMISSIONS, isApproved: true };
    }
    if (user.username === 'Sena') {
        return { ...user, role: 's3na', permissions: SENA_PERMISSIONS, isApproved: true };
    }
    if (user.username === 'Tuna') {
        return { ...user, role: 'admin', tier: 'architect', permissions: ADMIN_PERMISSIONS, isApproved: true, accessTag: 'quantum' };
    }
    if (user.username === 'hoca') {
        // CRITICAL: For Hoca, we MUST allow theme changes.
        // We only enforce Role/Permissions/Tier.
        // We do NOT touch `preferences` here, letting the storage version persist.
        return { 
            ...user, // Keep preferences from storage
            role: 'academic', 
            tier: 'architect', 
            permissions: ACADEMIC_PERMISSIONS, 
            isApproved: true
        };
    }
    return user;
};

export const authService = {
  // CRITICAL: Initialize Database ONLY when called by AppLifecycle
  initializeDB: () => {
    const users = storageService.getUsers();
    let hasChanges = false;
    
    // 1. Ensure Admin
    if (!users.find(u => u.username.toLowerCase() === SEED_ADMIN.username.toLowerCase())) {
      users.push(SEED_ADMIN);
      hasChanges = true;
    }
    
    // 2. Ensure Sena
    const senaIndex = users.findIndex(u => u.username === 'Sena');
    if (senaIndex === -1) {
        users.push(SEED_SENA);
        hasChanges = true;
    } else {
        // Sena likes her theme forced
        if (!users[senaIndex].preferences || users[senaIndex].preferences?.theme !== 'rose') {
             users[senaIndex] = { ...users[senaIndex], preferences: { ...users[senaIndex].preferences, ...SEED_SENA.preferences } } as any;
             hasChanges = true;
        }
    }

    // 3. Ensure Tuna
    const tunaIndex = users.findIndex(u => u.username === 'Tuna');
    if (tunaIndex === -1) {
        users.push(SEED_TUNA);
        hasChanges = true;
    } else {
        // Tuna settings check
        if (!users[tunaIndex].accessTag || users[tunaIndex].accessTag !== 'quantum') {
             users[tunaIndex] = { ...users[tunaIndex], ...SEED_TUNA, profile: { ...users[tunaIndex].profile, ...SEED_TUNA.profile } } as any;
             hasChanges = true;
        }
    }

    // 4. Ensure Hoca
    const hocaIndex = users.findIndex(u => u.username === 'hoca');
    if (hocaIndex === -1) {
        users.push(SEED_HOCA);
        hasChanges = true;
    } else {
        // For Hoca: Ensure account exists and has role, but DO NOT overwrite preferences if they exist.
        if (users[hocaIndex].role !== 'academic') {
            users[hocaIndex] = { 
                ...users[hocaIndex], 
                role: 'academic',
                tier: 'architect',
                permissions: ACADEMIC_PERMISSIONS,
                // Only set default preferences if NONE exist
                preferences: users[hocaIndex].preferences || SEED_HOCA.preferences
            } as any;
            hasChanges = true;
        }
    }

    // 5. Ensure X
    if (!users.find(u => u.username.toLowerCase() === SEED_X.username.toLowerCase())) {
      users.push(SEED_X);
      hasChanges = true;
    }

    if (hasChanges) {
        storageService.saveUsers(users);
    }
  },

  getUsers: (): User[] => {
    const users = storageService.getUsers();
    return users.map(u => enforceSuperAdmin(u));
  },

  login: (username: string, password: string): { success: boolean; user?: User; error?: string } => {
    const users = authService.getUsers();
    const cleanUsername = username.trim();
    
    let user = users.find(u => u.username.toLowerCase() === cleanUsername.toLowerCase() && u.passwordHash === password);
    
    if (!user) {
        return { success: false, error: 'Invalid credentials.' };
    }
    
    // Apply role rules (but keep user preferences)
    user = enforceSuperAdmin(user);

    if (user.isApproved !== true) {
        return { success: false, error: 'Account pending Admin approval.' };
    }

    if (!user.permissions) {
        user.permissions = (user.role === 'admin' || user.role === 's3na' || user.role === 'academic') ? ADMIN_PERMISSIONS : DEFAULT_PERMISSIONS;
    }

    storageService.saveCurrentUser(user); 
    return { success: true, user: user! };
  },

  register: (username: string, password: string): { success: boolean; error?: string } => {
    const users = authService.getUsers();
    const cleanUsername = username.trim();
    if (users.find(u => u.username.toLowerCase() === cleanUsername.toLowerCase())) {
      return { success: false, error: 'Username taken.' };
    }

    const newUser: User = {
      id: Date.now().toString(),
      username: cleanUsername,
      passwordHash: password,
      role: 'user',
      tier: 'free',
      permissions: DEFAULT_PERMISSIONS,
      isApproved: false, 
      createdAt: Date.now()
    };

    users.push(newUser);
    storageService.saveUsers(users); 
    
    return { success: true };
  },

  logout: () => {
    storageService.saveCurrentUser(null); 
  },

  getCurrentUser: (): User | null => {
    let u = storageService.getCurrentUser(); 
    if (u) {
        u = enforceSuperAdmin(u);
        if (!u.permissions) {
            u.permissions = (u.role === 'admin' || u.role === 's3na' || u.role === 'academic') ? ADMIN_PERMISSIONS : DEFAULT_PERMISSIONS;
        }
    }
    return u;
  },

  updateProfile: (profile: UserProfile) => {
    const currentUser = authService.getCurrentUser();
    if (!currentUser) return;

    const updatedUser = { ...currentUser, profile };
    authService.updateUser(updatedUser);
  },

  changePassword: (newPassword: string) => {
      const currentUser = authService.getCurrentUser();
      if (!currentUser) return;
      
      const updatedUser = { ...currentUser, passwordHash: newPassword };
      authService.updateUser(updatedUser);
  },

  updateUser: (updatedUser: User) => {
    const users = authService.getUsers();
    // When updating, we must ensure we don't accidentally revert super admin roles, 
    // but allow preference changes to pass through enforceSuperAdmin
    const finalUser = enforceSuperAdmin(updatedUser);
    
    const newUsers = users.map(u => u.id === finalUser.id ? finalUser : u);
    storageService.saveUsers(newUsers); 
    
    const current = authService.getCurrentUser();
    if (current && current.id === finalUser.id) {
        storageService.saveCurrentUser(finalUser); 
    }
  },

  approveUser: (userId: string) => {
    const users = authService.getUsers();
    const updated = users.map(u => u.id === userId ? { ...u, isApproved: true } : u);
    storageService.saveUsers(updated); 
  },

  deleteUser: (userId: string) => {
    const users = authService.getUsers();
    const userToDelete = users.find(u => u.id === userId);
    
    if (userToDelete && userToDelete.username.toLowerCase() === 'xstana') {
        alert("Cannot delete System Architect (xstana).");
        return;
    }

    const updated = users.filter(u => u.id !== userId);
    storageService.saveUsers(updated); 
  }
};
