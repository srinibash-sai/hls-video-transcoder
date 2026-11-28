# Storage and workspace

`S3ObjectStorage` downloads and uploads files and can delete an input object. `WorkspaceManager` creates a per-video directory under the configured workspace path and removes it when pipeline processing finishes.

Input deletion is controlled by `DELETE_SOURCE_AFTER_SUCCESS` and is disabled by default.
