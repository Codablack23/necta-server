export enum NotificationSettingCode {
  MESSAGING = 'messaging',
  VERIFICATION = 'verification',
  JOB_ACCEPTANCE = 'job_acceptance',
  JOB_REJECTION = 'job_rejection',
  JOB_TERMINATION = 'job_termination',
  JOB_OFFER = 'job_offer',
  MILESTONE_COMPLETION = 'milestone_completion',
  NEWSLETTER = 'newsletter',
  NEW_MESSAGE = 'new_message',
}
export enum NotificationChannel {
  EMAIL = 'email',
  PUSH = 'push',
}

type NotificationSettings = {
  [key in NotificationChannel]: Partial<
    Record<
      NotificationSettingCode,
      {
        enabled: boolean;
        description: string;
      }
    >
  >;
};

export const NOTIFICATION_SETTINGS: NotificationSettings = {
  [NotificationChannel.EMAIL]: {
    [NotificationSettingCode.JOB_ACCEPTANCE]: {
      enabled: true,
      description: 'Notifies when a job is accepted',
    },
    [NotificationSettingCode.JOB_REJECTION]: {
      enabled: true,
      description: 'Notifies when a job is rejected',
    },
    [NotificationSettingCode.JOB_TERMINATION]: {
      enabled: true,
      description: 'Notifies when a job is terminated',
    },
    [NotificationSettingCode.JOB_OFFER]: {
      enabled: true,
      description: 'Notifies when a job offer is received',
    },
    [NotificationSettingCode.MILESTONE_COMPLETION]: {
      enabled: true,
      description: 'Notifies when a milestone is completed',
    },
    [NotificationSettingCode.NEWSLETTER]: {
      enabled: true,
      description: 'Newsletter notifications',
    },
    [NotificationSettingCode.NEW_MESSAGE]: {
      enabled: true,
      description: 'Notifies when a new message is received',
    },
  },
  [NotificationChannel.PUSH]: {
    [NotificationSettingCode.MESSAGING]: {
      enabled: true,
      description: 'Push notification for messaging',
    },
    [NotificationSettingCode.VERIFICATION]: {
      enabled: true,
      description: 'Push notification for verification',
    },
  },
};
