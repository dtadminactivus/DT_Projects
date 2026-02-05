export type DocumentPermissionType = {
    user: string;
    canView: boolean;
    canDownload: boolean;
  };
  
  export type DocumentFileType = {
    _id: string;
    name: string;
    type: string;
    size: number;
    url: string;
    accessLevel: "VIEW" | "DOWNLOAD" | "CUSTOM";
    permissions: DocumentPermissionType[];
    createdAt: Date;
    updatedAt: Date;
  };
  