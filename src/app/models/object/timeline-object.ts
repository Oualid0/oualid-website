export type TimelineItemType = 'SideProject' | 'CustomerProject' | 'Certificate' | 'Apprenticeship';

export interface TimelineObject {
    type: TimelineItemType;
    dateStart: string;
    dateEnd: string | null;
    ongoing: boolean;
    name: string;
    description: string | null;
    link: string | null;
    linkName: string | null;
    company: string | null;
    customer: string | null;
    tech: string[] | null;
    /** Client and details may not be named; shows a note below the technologies. */
    confidential?: boolean;
}
