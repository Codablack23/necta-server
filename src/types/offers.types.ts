/* eslint-disable prettier/prettier */
export enum JobOfferStatus{
    IN_PROGRESS = "IN_PROGRESS",
    DISPUTED = "DISPUTED",
    PENDING = "PENDING",
    ACCEPTED = "ACCEPTED",
    COMPLETED = "COMPLETED",
    IN_REVIEW = "IN_REVIEW",
    REJECTED = "REJECTED",
    CANCELLED = "CANCELLED",
}
export enum JobPostingStatus{
    OPEN = "OPEN",
    CLOSED = "CLOSED",
}

export enum IssueStatus{
    PENDING = "PENDING",
    UNDER_REVIEW = "UNDER_REVIEW",
    CLOSED = "CLOSED",
}

export enum IssueType{
    SUPPORT = "SUPPORT",
    DISPUTE = "DISPUTE"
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