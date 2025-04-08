/* eslint-disable prettier/prettier */
export enum AccountType{
    CLIENT = "CLIENT",
    PENDING = "PENDING",
    CONTRACTOR = "CONTRACTOR",
    WORKER = "WORKER"
}
export enum AuthType{
    FORM = "FORM",
    OAUTH = "OAUTH"
}

export enum UserStatus{
    ACTIVE = "ACTIVE",
    ONBOARDING = "ONBOARDING",
    DELETED = "DELETED",
    SUSPENDED = "SUSPENDED",
    BLOCKED = "BLOCKED"
}