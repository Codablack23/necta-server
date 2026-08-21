/* eslint-disable prettier/prettier */
export enum AccountType{
    CLIENT = "CLIENT",
    SERVICE_PROVIDER = "SERVICE_PROVIDER",
}

export enum UserType{
    USER = "USER",
    ADMIN = "ADMIN"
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

export enum KycStatus{
    UNVERIFIED="UNVERIFIED",
    VERIFIED="VERIFIED",
    REJECTED="REJECTED",
    PENDING="PENDING",
    EXPIRED="EXPIRED",
}
export enum KYCStatus{
    VERIFIED="VERIFIED",
    REJECTED="REJECTED",
    PENDING="PENDING",
    EXPIRED="EXPIRED",
}