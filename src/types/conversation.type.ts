/* eslint-disable prettier/prettier */
export enum ConversationType {
    ISSUE = "ISSUE",
    JOB_OFFER = "JOB_OFFER",
    SUPPORT = "SUPPORT",
    BROADCAST = "BROADCAST",
    DIRECT_MESSAGE = "DIRECT_MESSAGE"
}
export enum ParticipantStatus {
    PENDING = "PENDING",
    ACTIVE = "ACTIVE",
    DISABLED = "DISABLED",
}

export enum ConversationRole {
    CLIENT = "CLIENT",
    PROVIDER = "PROVIDER",
    SYSTEM = "SYSTEM",
    ADMIN = "ADMIN"
}

export enum ConversationStatus {
    OPEN = "OPEN",
    CLOSED = "CLOSED",
}
export enum NewIssueStatus {
    OPEN = "OPEN",
    IN_PROGRESS = "IN_PROGRESS",
    CLOSED = "CLOSED",
}

export enum MessageType {
    TEXT = "TEXT",
    ATTACHMENT = "ATTACHMENT",
    VOICE_NOTE = "VOICE_NOTE",
    CALL = "CALL"
}

export enum AttachmentType {
    IMAGE = "IMAGE",
    VIDEO = "VIDEO",
    AUDIO = "AUDIO",
    DOCUMENT = "DOCUMENT",
    ARCHIVE = "ARCHIVE",
    OTHER = "OTHER"
}

export enum ConversationAction {
    MUTE = "MUTE",
    UNMUTE = "UNMUTE",
    BLOCK = "BLOCK",
    UNBLOCK = "UNBLOCK",
    PIN = "PIN",
    UNPIN = "UNPIN",
}

export enum CallType{
    AUDIO="AUDIO",
    VIDEO="VIDEO"
}
export enum DbCallStatus{
    REJECTED="REJECTED",
    MISSED="MISSED"
}
export enum CallStatus{
    ACCEPTED="ACCEPTED",
    REJECTED="REJECTED",
    MISSED="MISSED"
}
