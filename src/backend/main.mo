import Array "mo:core/Array";
import Map "mo:core/Map";
import Time "mo:core/Time";
import Order "mo:core/Order";
import Text "mo:core/Text";
import List "mo:core/List";
import Blob "mo:core/Blob";
import Iter "mo:core/Iter";
import Runtime "mo:core/Runtime";
import Principal "mo:core/Principal";
import MixinStorage "blob-storage/Mixin";
import MixinAuthorization "authorization/MixinAuthorization";
import AccessControl "authorization/access-control";

actor {
  let accessControlState = AccessControl.initState();
  include MixinAuthorization(accessControlState);
  include MixinStorage();

  public type UserProfile = {
    name : Text;
  };

  let userProfiles = Map.empty<Principal, UserProfile>();

  public query ({ caller }) func getCallerUserProfile() : async ?UserProfile {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can access profiles");
    };
    userProfiles.get(caller);
  };

  public query ({ caller }) func getUserProfile(user : Principal) : async ?UserProfile {
    if (caller != user and not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Can only view your own profile");
    };
    userProfiles.get(user);
  };

  public shared ({ caller }) func saveCallerUserProfile(profile : UserProfile) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can save profiles");
    };
    userProfiles.add(caller, profile);
  };

  type ChatMessage = {
    id : Text;
    author : Principal;
    authorName : Text;
    content : Text;
    timestamp : Int;
  };

  module ChatMessage {
    public func compareByTimestampAscending(message1 : ChatMessage, message2 : ChatMessage) : Order.Order {
      Int.compare(message1.timestamp, message2.timestamp);
    };
  };

  let chatMessages = Map.empty<Text, ChatMessage>();

  type Invitation = {
    id : Text;
    creator : Principal;
    creatorName : Text;
    title : Text;
    description : Text;
    dateTime : Text;
    location : Text;
    rsvpNotes : Text;
    timestamp : Int;
  };

  let invitations = Map.empty<Text, Invitation>();

  type Photo = {
    id : Text;
    uploader : Principal;
    uploaderName : Text;
    caption : Text;
    timestamp : Int;
    imageData : Blob;
  };

  let photos = Map.empty<Text, Photo>();

  type Report = {
    id : Text;
    reporter : Principal;
    contentType : Text;
    contentId : Text;
    reason : Text;
    timestamp : Int;
  };

  let chatMessageReports = Map.empty<Text, List.List<Report>>();
  let invitationReports = Map.empty<Text, List.List<Report>>();
  let photoReports = Map.empty<Text, List.List<Report>>();

  public shared ({ caller }) func postChatMessage(authorName : Text, content : Text) : async ChatMessage {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized: Only users can post messages");
    };

    let messageId = authorName.concat(Time.now().toText());
    let message : ChatMessage = {
      id = messageId;
      author = caller;
      authorName;
      content;
      timestamp = Time.now();
    };

    chatMessages.add(messageId, message);
    message;
  };

  public query ({ caller }) func getChatMessages() : async [ChatMessage] {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized: Only users can view messages");
    };

    let messagesIter = chatMessages.values();
    let messagesArray = messagesIter.toArray();
    messagesArray.sort(ChatMessage.compareByTimestampAscending);
  };

  public shared ({ caller }) func deleteOwnChatMessage(messageId : Text) : async () {
    switch (chatMessages.get(messageId)) {
      case (null) {
        Runtime.trap("Message not found");
      };
      case (?message) {
        if (caller != message.author) {
          Runtime.trap("Unauthorized: You can only delete your own messages");
        };
        chatMessages.remove(messageId);
      };
    };
  };

  public shared ({ caller }) func createInvitation(creatorName : Text, title : Text, description : Text, dateTime : Text, location : Text, rsvpNotes : Text) : async Invitation {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized: Only users can create invitations");
    };

    let invitationId = creatorName.concat(Time.now().toText());
    let invitation : Invitation = {
      id = invitationId;
      creator = caller;
      creatorName;
      title;
      description;
      dateTime;
      location;
      rsvpNotes;
      timestamp = Time.now();
    };

    invitations.add(invitationId, invitation);
    invitation;
  };

  public query ({ caller }) func getInvitations() : async [Invitation] {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized: Only users can view invitations");
    };

    let invitationsIter = invitations.values();
    invitationsIter.toArray();
  };

  public query ({ caller }) func getInvitation(invitationId : Text) : async ?Invitation {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized: Only users can view invitations");
    };

    invitations.get(invitationId);
  };

  public shared ({ caller }) func deleteOwnInvitation(invitationId : Text) : async () {
    switch (invitations.get(invitationId)) {
      case (null) {
        Runtime.trap("Invitation not found");
      };
      case (?invitation) {
        if (caller != invitation.creator) {
          Runtime.trap("Unauthorized: You can only delete your own invitations");
        };
        invitations.remove(invitationId);
      };
    };
  };

  public shared ({ caller }) func uploadPhoto(uploaderName : Text, caption : Text, imageData : Blob) : async Photo {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized: Only users can upload photos");
    };

    let photoId = uploaderName.concat(Time.now().toText());
    let photo : Photo = {
      id = photoId;
      uploader = caller;
      uploaderName;
      caption;
      timestamp = Time.now();
      imageData;
    };

    photos.add(photoId, photo);
    photo;
  };

  public query ({ caller }) func getPhotos() : async [Photo] {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized: Only users can view photos");
    };

    let photosIter = photos.values();
    photosIter.toArray();
  };

  public query ({ caller }) func getPhoto(photoId : Text) : async ?Photo {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized: Only users can view photos");
    };

    photos.get(photoId);
  };

  public shared ({ caller }) func deleteOwnPhoto(photoId : Text) : async () {
    switch (photos.get(photoId)) {
      case (null) {
        Runtime.trap("Photo not found");
      };
      case (?photo) {
        if (caller != photo.uploader) {
          Runtime.trap("Unauthorized: You can only delete your own photos");
        };
        photos.remove(photoId);
      };
    };
  };

  public shared ({ caller }) func reportChatMessage(messageId : Text, reason : Text) : async () {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized: Only users can report messages");
    };

    let reportId = messageId.concat(Time.now().toText());
    let report : Report = {
      id = reportId;
      reporter = caller;
      contentType = "chat_message";
      contentId = messageId;
      reason;
      timestamp = Time.now();
    };

    let existingReports = switch (chatMessageReports.get(messageId)) {
      case (null) { List.empty<Report>() };
      case (?reports) { reports };
    };

    existingReports.add(report);
    chatMessageReports.add(messageId, existingReports);
  };

  public shared ({ caller }) func reportInvitation(invitationId : Text, reason : Text) : async () {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized: Only users can report invitations");
    };

    let reportId = invitationId.concat(Time.now().toText());
    let report : Report = {
      id = reportId;
      reporter = caller;
      contentType = "invitation";
      contentId = invitationId;
      reason;
      timestamp = Time.now();
    };

    let existingReports = switch (invitationReports.get(invitationId)) {
      case (null) { List.empty<Report>() };
      case (?reports) { reports };
    };

    existingReports.add(report);
    invitationReports.add(invitationId, existingReports);
  };

  public shared ({ caller }) func reportPhoto(photoId : Text, reason : Text) : async () {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized: Only users can report photos");
    };

    let reportId = photoId.concat(Time.now().toText());
    let report : Report = {
      id = reportId;
      reporter = caller;
      contentType = "photo";
      contentId = photoId;
      reason;
      timestamp = Time.now();
    };

    let existingReports = switch (photoReports.get(photoId)) {
      case (null) { List.empty<Report>() };
      case (?reports) { reports };
    };

    existingReports.add(report);
    photoReports.add(photoId, existingReports);
  };

  public query ({ caller }) func getChatMessageReports(messageId : Text) : async [Report] {
    if (not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Only admins can view reports");
    };

    switch (chatMessageReports.get(messageId)) {
      case (null) { [] };
      case (?reports) { reports.toArray() };
    };
  };

  public query ({ caller }) func getInvitationReports(invitationId : Text) : async [Report] {
    if (not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Only admins can view reports");
    };

    switch (invitationReports.get(invitationId)) {
      case (null) { [] };
      case (?reports) { reports.toArray() };
    };
  };

  public query ({ caller }) func getPhotoReports(photoId : Text) : async [Report] {
    if (not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Only admins can view reports");
    };

    switch (photoReports.get(photoId)) {
      case (null) { [] };
      case (?reports) { reports.toArray() };
    };
  };
};
