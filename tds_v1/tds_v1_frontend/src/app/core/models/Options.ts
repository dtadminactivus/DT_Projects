
export interface SelectOption {
    label: string;
    value: string;
}

export interface NestedSelectionOptions {
    children: (string | boolean | number)[]
    label: string
    value: string | number | boolean
}