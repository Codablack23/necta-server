import {
  AdminPermissionAction,
  AdminPermissionModule,
  AdminRole,
} from 'src/types';

interface PresetObject {
  module: AdminPermissionModule;
  actions: AdminPermissionAction[];
}

type AdminPermissionPresets = {
  [key in AdminRole]: {
    base: PresetObject[];
    required: PresetObject[];
    forbidden: PresetObject[];
  };
};

export const ADMIN_PERMISSION_PRESETS: AdminPermissionPresets = {
  [AdminRole.ROOT_ADMIN]: {
    base: [
      // Root admin can view setup related things
      {
        module: AdminPermissionModule.USER,
        actions: [AdminPermissionAction.READ],
      },
      {
        module: AdminPermissionModule.ADMIN,
        actions: [AdminPermissionAction.CREATE, AdminPermissionAction.READ],
      },
      {
        module: AdminPermissionModule.ROLES_AND_PERMISSIONS,
        actions: [AdminPermissionAction.CREATE, AdminPermissionAction.READ],
      },
    ],
    required: [
      // Root admin must always have these
      {
        module: AdminPermissionModule.ADMIN,
        actions: [AdminPermissionAction.CREATE, AdminPermissionAction.READ],
      },
      {
        module: AdminPermissionModule.ROLES_AND_PERMISSIONS,
        actions: [AdminPermissionAction.CREATE, AdminPermissionAction.READ],
      },
    ],
    forbidden: [
      // Root admin cannot tamper with other admins or permissions
      {
        module: AdminPermissionModule.ADMIN,
        actions: [AdminPermissionAction.UPDATE, AdminPermissionAction.DELETE],
      },
      {
        module: AdminPermissionModule.ROLES_AND_PERMISSIONS,
        actions: [AdminPermissionAction.UPDATE, AdminPermissionAction.DELETE],
      },
    ],
  },

  [AdminRole.SUPER_ADMIN]: {
    base: [
      {
        module: AdminPermissionModule.USER,
        actions: [
          AdminPermissionAction.CREATE,
          AdminPermissionAction.READ,
          AdminPermissionAction.UPDATE,
          AdminPermissionAction.DELETE,
        ],
      },
      {
        module: AdminPermissionModule.PAYMENT_TRANSACTIONS,
        actions: [AdminPermissionAction.READ],
      },
      {
        module: AdminPermissionModule.PAYMENT_REFUNDS,
        actions: [AdminPermissionAction.READ, AdminPermissionAction.UPDATE],
      },
      {
        module: AdminPermissionModule.FINANCE_ANALYSIS,
        actions: [AdminPermissionAction.READ],
      },

      {
        module: AdminPermissionModule.DISPUTE_TICKET,
        actions: [AdminPermissionAction.READ, AdminPermissionAction.UPDATE],
      },
      {
        module: AdminPermissionModule.DISPUTE_CHAT,
        actions: [AdminPermissionAction.READ, AdminPermissionAction.CREATE],
      },
      {
        module: AdminPermissionModule.SUPPORT_TICKET,
        actions: [AdminPermissionAction.READ, AdminPermissionAction.UPDATE],
      },
      {
        module: AdminPermissionModule.SUPPORT_CHAT,
        actions: [AdminPermissionAction.READ, AdminPermissionAction.CREATE],
      },

      {
        module: AdminPermissionModule.ADMIN,
        actions: [
          AdminPermissionAction.CREATE,
          AdminPermissionAction.READ,
          AdminPermissionAction.UPDATE,
          AdminPermissionAction.DELETE,
        ],
      },
      {
        module: AdminPermissionModule.ROLES_AND_PERMISSIONS,
        actions: [
          AdminPermissionAction.CREATE,
          AdminPermissionAction.READ,
          AdminPermissionAction.UPDATE,
          AdminPermissionAction.DELETE,
        ],
      },
      {
        module: AdminPermissionModule.KYC_AND_IDENTITY,
        actions: [AdminPermissionAction.READ, AdminPermissionAction.UPDATE],
      },
    ],
    required: [
      {
        module: AdminPermissionModule.ADMIN,
        actions: [
          AdminPermissionAction.CREATE,
          AdminPermissionAction.READ,
          AdminPermissionAction.UPDATE,
          AdminPermissionAction.DELETE,
        ],
      },
      {
        module: AdminPermissionModule.ROLES_AND_PERMISSIONS,
        actions: [
          AdminPermissionAction.CREATE,
          AdminPermissionAction.READ,
          AdminPermissionAction.UPDATE,
          AdminPermissionAction.DELETE,
        ],
      },
    ],
    forbidden: [],
  },

  [AdminRole.ADMIN]: {
    base: [
      {
        module: AdminPermissionModule.USER,
        actions: [AdminPermissionAction.READ, AdminPermissionAction.UPDATE],
      },
      {
        module: AdminPermissionModule.DISPUTE_TICKET,
        actions: [AdminPermissionAction.READ, AdminPermissionAction.UPDATE],
      },
      {
        module: AdminPermissionModule.DISPUTE_CHAT,
        actions: [AdminPermissionAction.READ, AdminPermissionAction.CREATE],
      },
      {
        module: AdminPermissionModule.SUPPORT_TICKET,
        actions: [AdminPermissionAction.READ, AdminPermissionAction.UPDATE],
      },
      {
        module: AdminPermissionModule.SUPPORT_CHAT,
        actions: [AdminPermissionAction.READ, AdminPermissionAction.CREATE],
      },
      {
        module: AdminPermissionModule.PAYMENT_TRANSACTIONS,
        actions: [AdminPermissionAction.READ],
      },
    ],
    required: [
      {
        module: AdminPermissionModule.USER,
        actions: [AdminPermissionAction.READ],
      },
      {
        module: AdminPermissionModule.DISPUTE_TICKET,
        actions: [AdminPermissionAction.READ],
      },
    ],
    forbidden: [],
  },

  [AdminRole.SUPPORT_ADMIN]: {
    base: [
      {
        module: AdminPermissionModule.USER,
        actions: [AdminPermissionAction.READ],
      },
      {
        module: AdminPermissionModule.SUPPORT_TICKET,
        actions: [
          AdminPermissionAction.CREATE,
          AdminPermissionAction.READ,
          AdminPermissionAction.UPDATE,
        ],
      },
      {
        module: AdminPermissionModule.SUPPORT_CHAT,
        actions: [AdminPermissionAction.CREATE, AdminPermissionAction.READ],
      },

      // Support can view disputes but not handle finances
      {
        module: AdminPermissionModule.DISPUTE_TICKET,
        actions: [AdminPermissionAction.READ],
      },
      {
        module: AdminPermissionModule.DISPUTE_CHAT,
        actions: [AdminPermissionAction.READ],
      },
    ],
    required: [],
    forbidden: [
      {
        module: AdminPermissionModule.PAYMENT_REFUNDS,
        actions: [AdminPermissionAction.UPDATE],
      },
    ],
  },

  [AdminRole.FINANCE_ADMIN]: {
    base: [
      {
        module: AdminPermissionModule.PAYMENT_TRANSACTIONS,
        actions: [AdminPermissionAction.READ],
      },
      {
        module: AdminPermissionModule.PAYMENT_REFUNDS,
        actions: [AdminPermissionAction.READ, AdminPermissionAction.UPDATE],
      },
      {
        module: AdminPermissionModule.FINANCE_ANALYSIS,
        actions: [AdminPermissionAction.READ],
      },

      {
        module: AdminPermissionModule.DISPUTE_TICKET,
        actions: [AdminPermissionAction.READ, AdminPermissionAction.UPDATE],
      },
      {
        module: AdminPermissionModule.DISPUTE_CHAT,
        actions: [AdminPermissionAction.READ, AdminPermissionAction.CREATE],
      },

      {
        module: AdminPermissionModule.SUPPORT_TICKET,
        actions: [AdminPermissionAction.READ],
      },
    ],
    required: [],
    forbidden: [
      {
        module: AdminPermissionModule.ADMIN,
        actions: [AdminPermissionAction.CREATE],
      },
      {
        module: AdminPermissionModule.ROLES_AND_PERMISSIONS,
        actions: [AdminPermissionAction.UPDATE],
      },
    ],
  },
};
