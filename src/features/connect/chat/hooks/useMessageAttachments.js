import { useState, useRef, useEffect, useCallback } from "react";

import { useUploadMessageAttachmentMutation } from "../services/chatApi";

import { CHAT_ATTACHMENT_POLICY } from "../constants/chat.constants";

const UPLOAD_EXPIRY_MS = 60 * 60 * 1000;

const DEFAULT_PROGRESS = {
  completed: 0,
  total: 0,
  percentage: 0,
};

// ==================== Message Attachments Hook ====================

export const useMessageAttachments = (
  conversationId,
  { enabled = true } = {},
) => {
  // ==================== Mutation ====================

  const [uploadAttachment] = useUploadMessageAttachmentMutation();

  // ==================== Local State ====================

  const [isUploading, setIsUploading] = useState(false);

  const [uploadProgress, setUploadProgress] = useState(DEFAULT_PROGRESS);

  // ==================== References ====================

  const scopeRef = useRef(null);

  // ==================== Conversation Lifecycle ====================

  useEffect(() => {
    const scope = {
      conversationId,

      uploadedFiles: new WeakMap(),

      activeRequest: null,

      isUploading: false,
    };

    scopeRef.current = scope;

    setIsUploading(false);

    setUploadProgress(DEFAULT_PROGRESS);

    return () => {
      if (scopeRef.current === scope) {
        scopeRef.current = null;
      }

      scope.activeRequest?.abort();
    };
  }, [conversationId]);

  // ==================== Upload Attachments ====================

  const uploadAttachments = useCallback(
    async (files = []) => {
      const scope = scopeRef.current;

      // 1. Validate upload access
      if (
        !enabled ||
        !conversationId ||
        !scope ||
        scope.conversationId !== conversationId
      ) {
        throw new Error("Attachment upload is unavailable");
      }

      // 2. Validate files
      if (
        !Array.isArray(files) ||
        files.length > CHAT_ATTACHMENT_POLICY.maxFiles
      ) {
        throw new Error("Invalid attachment selection");
      }

      if (!files.length) {
        return [];
      }

      if (new Set(files).size !== files.length) {
        throw new Error("Duplicate attachments are not allowed");
      }

      for (const file of files) {
        if (
          !(file instanceof File) ||
          file.size === 0 ||
          file.size > CHAT_ATTACHMENT_POLICY.maxFileSize ||
          !CHAT_ATTACHMENT_POLICY.allowedMimeTypes.includes(file.type)
        ) {
          throw new Error(
            `Invalid attachment: ${file?.name || "Unknown file"}`,
          );
        }
      }

      // 3. Prevent duplicate uploads
      if (scope.isUploading) {
        throw new Error("Attachment upload is already in progress");
      }

      scope.isUploading = true;

      setIsUploading(true);

      setUploadProgress({
        completed: 0,
        total: files.length,
        percentage: 0,
      });

      const attachmentIds = [];

      let completed = 0;

      try {
        // 4. Upload files sequentially
        for (const file of files) {
          if (scopeRef.current !== scope) {
            throw new Error("Attachment upload cancelled");
          }

          // 5. Check previously uploaded file
          const cachedAttachment = scope.uploadedFiles.get(file);

          let attachmentId;

          if (cachedAttachment && cachedAttachment.expiresAt > Date.now()) {
            // Reuse successfully uploaded attachment
            attachmentId = cachedAttachment.attachmentId;
          } else {
            // 6. Upload new file
            const uploadStartedAt = Date.now();

            const request = uploadAttachment({
              conversationId,
              file,
            });

            scope.activeRequest = request;

            const response = await request.unwrap();

            scope.activeRequest = null;

            if (scopeRef.current !== scope) {
              throw new Error("Attachment upload cancelled");
            }

            const attachment = response?.data;

            // Support common attachment ID response fields
            attachmentId =
              attachment?._id || attachment?.id || attachment?.attachmentId;

            // 7. Validate attachment response
            if (
              typeof attachmentId !== "string" ||
              !/^[a-fA-F0-9]{24}$/.test(attachmentId)
            ) {
              throw new Error("Invalid attachment response");
            }

            // 8. Calculate upload expiration
            const serverExpiresAt = Date.parse(attachment?.expiresAt);

            const expiresAt = Number.isFinite(serverExpiresAt)
              ? serverExpiresAt
              : uploadStartedAt + UPLOAD_EXPIRY_MS;

            if (expiresAt <= Date.now()) {
              throw new Error("Uploaded attachment has expired");
            }

            // 9. Cache successful upload
            scope.uploadedFiles.set(file, {
              attachmentId,
              expiresAt,
            });
          }

          attachmentIds.push(attachmentId);

          completed += 1;

          // 10. Update upload progress
          setUploadProgress({
            completed,

            total: files.length,

            percentage: Math.round((completed / files.length) * 100),
          });
        }

        // 11. Return uploaded attachment IDs
        return attachmentIds;
      } finally {
        scope.activeRequest = null;

        scope.isUploading = false;

        if (scopeRef.current === scope) {
          setIsUploading(false);
        }
      }
    },

    [conversationId, enabled, uploadAttachment],
  );

  // ==================== Clear Uploaded Attachments ====================

  const clearUploadedAttachments = useCallback(() => {
    const scope = scopeRef.current;

    if (!scope || scope.isUploading) {
      return;
    }

    scope.uploadedFiles = new WeakMap();

    setUploadProgress(DEFAULT_PROGRESS);
  }, []);

  // ==================== Return Hook ====================

  return {
    uploadAttachments,

    clearUploadedAttachments,

    isUploading,

    uploadProgress,
  };
};
