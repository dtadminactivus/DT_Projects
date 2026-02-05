export interface NotificationType {
    color: 'success' | 'error' | 'info' | 'warning';
    msg: string;
    image?: string;
    title:"Success" | "Failure"
}

