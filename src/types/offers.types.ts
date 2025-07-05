/* eslint-disable prettier/prettier */
export enum JobOfferStatus{
    IN_PROGRESS = "IN_PROGRESS",
    DISPUTED = "DISPUTED",
    PENDING = "PENDING",
    COMPLETED = "COMPLETED",
    REJECTED = "REJECTED",
    CANCELLED = "CANCELLED",
}

export enum IssueStatus{
    PENDING = "PENDING",
    UNDER_REVIEW = "UNDER_REVIEW",
    CLOSED = "CLOSED",
}
export enum ConversationStatus{
    OPEN = "OPEN",
    CLOSED = "CLOSED",
}

export enum ConversationRole{
    CLIENT = "CLIENT",
    PROVIDER = "PROVIDER",
    SYSTEM = "SYSTEM",
    ADMIN = "ADMIN"
}

export enum IssueType{
    SUPPORT = "SUPPORT",
    DISPUTE = "DISPUTE"
}

export enum ConversationType{
    ISSUE = "ISSUE",
    JOB_OFFER = "JOB_OFFER",
    SUPPORT = "SUPPORT",
    BROADCAST = "BROADCAST",
}

export enum MilestoneStatus{
    PENDING="PENDING",
    COMPLETED="COMPLETED",
    PAID="PAID",
}

export enum JobOfferPaymentType{
    SINGLE_PAYMENT="SINGLE_PAYMENT",
    MILESTONE_PAYMENT = "MILESTONE_PAYMENT"
}