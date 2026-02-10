import type { Principal } from "@icp-sdk/core/principal";
export interface Some<T> {
    __kind__: "Some";
    value: T;
}
export interface None {
    __kind__: "None";
}
export type Option<T> = Some<T> | None;
export interface ChatMessage {
    id: string;
    content: string;
    authorName: string;
    author: Principal;
    timestamp: bigint;
}
export interface Invitation {
    id: string;
    title: string;
    creator: Principal;
    description: string;
    creatorName: string;
    timestamp: bigint;
    rsvpNotes: string;
    dateTime: string;
    location: string;
}
export interface Report {
    id: string;
    contentId: string;
    contentType: string;
    timestamp: bigint;
    reporter: Principal;
    reason: string;
}
export interface UserProfile {
    name: string;
}
export interface Photo {
    id: string;
    imageData: Uint8Array;
    uploaderName: string;
    timestamp: bigint;
    caption: string;
    uploader: Principal;
}
export enum UserRole {
    admin = "admin",
    user = "user",
    guest = "guest"
}
export interface backendInterface {
    assignCallerUserRole(user: Principal, role: UserRole): Promise<void>;
    createInvitation(creatorName: string, title: string, description: string, dateTime: string, location: string, rsvpNotes: string): Promise<Invitation>;
    deleteOwnChatMessage(messageId: string): Promise<void>;
    deleteOwnInvitation(invitationId: string): Promise<void>;
    deleteOwnPhoto(photoId: string): Promise<void>;
    getCallerUserProfile(): Promise<UserProfile | null>;
    getCallerUserRole(): Promise<UserRole>;
    getChatMessageReports(messageId: string): Promise<Array<Report>>;
    getChatMessages(): Promise<Array<ChatMessage>>;
    getInvitation(invitationId: string): Promise<Invitation | null>;
    getInvitationReports(invitationId: string): Promise<Array<Report>>;
    getInvitations(): Promise<Array<Invitation>>;
    getPhoto(photoId: string): Promise<Photo | null>;
    getPhotoReports(photoId: string): Promise<Array<Report>>;
    getPhotos(): Promise<Array<Photo>>;
    getUserProfile(user: Principal): Promise<UserProfile | null>;
    isCallerAdmin(): Promise<boolean>;
    postChatMessage(authorName: string, content: string): Promise<ChatMessage>;
    reportChatMessage(messageId: string, reason: string): Promise<void>;
    reportInvitation(invitationId: string, reason: string): Promise<void>;
    reportPhoto(photoId: string, reason: string): Promise<void>;
    saveCallerUserProfile(profile: UserProfile): Promise<void>;
    uploadPhoto(uploaderName: string, caption: string, imageData: Uint8Array): Promise<Photo>;
}
