import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useActor } from './useActor';
import type { UserProfile, ChatMessage, Invitation, Photo } from '../backend';

// User Profile Queries
export function useGetCallerUserProfile() {
  const { actor, isFetching: actorFetching } = useActor();

  const query = useQuery<UserProfile | null>({
    queryKey: ['currentUserProfile'],
    queryFn: async () => {
      if (!actor) throw new Error('Actor not available');
      return actor.getCallerUserProfile();
    },
    enabled: !!actor && !actorFetching,
    retry: false,
  });

  return {
    ...query,
    isLoading: actorFetching || query.isLoading,
    isFetched: !!actor && query.isFetched,
  };
}

export function useSaveCallerUserProfile() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (profile: UserProfile) => {
      if (!actor) throw new Error('Actor not available');
      return actor.saveCallerUserProfile(profile);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['currentUserProfile'] });
    },
  });
}

// Chat Queries
export function useGetChatMessages() {
  const { actor, isFetching } = useActor();

  return useQuery<ChatMessage[]>({
    queryKey: ['chatMessages'],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getChatMessages();
    },
    enabled: !!actor && !isFetching,
  });
}

export function usePostChatMessage() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ authorName, content }: { authorName: string; content: string }) => {
      if (!actor) throw new Error('Actor not available');
      return actor.postChatMessage(authorName, content);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['chatMessages'] });
    },
  });
}

export function useDeleteOwnChatMessage() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (messageId: string) => {
      if (!actor) throw new Error('Actor not available');
      return actor.deleteOwnChatMessage(messageId);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['chatMessages'] });
    },
  });
}

export function useReportChatMessage() {
  const { actor } = useActor();

  return useMutation({
    mutationFn: async ({ messageId, reason }: { messageId: string; reason: string }) => {
      if (!actor) throw new Error('Actor not available');
      return actor.reportChatMessage(messageId, reason);
    },
  });
}

// Invitation Queries
export function useGetInvitations() {
  const { actor, isFetching } = useActor();

  return useQuery<Invitation[]>({
    queryKey: ['invitations'],
    queryFn: async () => {
      if (!actor) return [];
      const invitations = await actor.getInvitations();
      return invitations.sort((a, b) => {
        const dateA = new Date(a.dateTime).getTime();
        const dateB = new Date(b.dateTime).getTime();
        return dateA - dateB;
      });
    },
    enabled: !!actor && !isFetching,
  });
}

export function useGetInvitation(invitationId: string | null) {
  const { actor, isFetching } = useActor();

  return useQuery<Invitation | null>({
    queryKey: ['invitation', invitationId],
    queryFn: async () => {
      if (!actor || !invitationId) return null;
      return actor.getInvitation(invitationId);
    },
    enabled: !!actor && !isFetching && !!invitationId,
  });
}

export function useCreateInvitation() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (data: {
      creatorName: string;
      title: string;
      description: string;
      dateTime: string;
      location: string;
      rsvpNotes: string;
    }) => {
      if (!actor) throw new Error('Actor not available');
      return actor.createInvitation(
        data.creatorName,
        data.title,
        data.description,
        data.dateTime,
        data.location,
        data.rsvpNotes
      );
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['invitations'] });
    },
  });
}

export function useDeleteOwnInvitation() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (invitationId: string) => {
      if (!actor) throw new Error('Actor not available');
      return actor.deleteOwnInvitation(invitationId);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['invitations'] });
    },
  });
}

export function useReportInvitation() {
  const { actor } = useActor();

  return useMutation({
    mutationFn: async ({ invitationId, reason }: { invitationId: string; reason: string }) => {
      if (!actor) throw new Error('Actor not available');
      return actor.reportInvitation(invitationId, reason);
    },
  });
}

// Photo Queries
export function useGetPhotos() {
  const { actor, isFetching } = useActor();

  return useQuery<Photo[]>({
    queryKey: ['photos'],
    queryFn: async () => {
      if (!actor) return [];
      const photos = await actor.getPhotos();
      return photos.sort((a, b) => Number(b.timestamp - a.timestamp));
    },
    enabled: !!actor && !isFetching,
  });
}

export function useGetPhoto(photoId: string | null) {
  const { actor, isFetching } = useActor();

  return useQuery<Photo | null>({
    queryKey: ['photo', photoId],
    queryFn: async () => {
      if (!actor || !photoId) return null;
      return actor.getPhoto(photoId);
    },
    enabled: !!actor && !isFetching && !!photoId,
  });
}

export function useUploadPhoto() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (data: {
      uploaderName: string;
      caption: string;
      imageData: Uint8Array;
    }) => {
      if (!actor) throw new Error('Actor not available');
      return actor.uploadPhoto(data.uploaderName, data.caption, data.imageData);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['photos'] });
    },
  });
}

export function useDeleteOwnPhoto() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (photoId: string) => {
      if (!actor) throw new Error('Actor not available');
      return actor.deleteOwnPhoto(photoId);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['photos'] });
    },
  });
}

export function useReportPhoto() {
  const { actor } = useActor();

  return useMutation({
    mutationFn: async ({ photoId, reason }: { photoId: string; reason: string }) => {
      if (!actor) throw new Error('Actor not available');
      return actor.reportPhoto(photoId, reason);
    },
  });
}
