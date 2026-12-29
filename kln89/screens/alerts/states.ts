// The states that the screens of Airspace and altitude alerting share: the two places of the airspace alert.

/**
 * A point in a shelf of the Class B area of Seattle that no other class B or C area of the extract touches within 5 NM.
 * The unit alerts the whole Class B as one area, so the message gives the ceiling of its highest sector.
 */
export const INSIDE = {lat: 47.15134, lon: -122.61756};

/** 8 NM south of INSIDE and 4.5 NM from the area: 90 kt north reaches it within the 10 minutes the unit looks ahead. */
export const SOUTH = {lat: 47.018, lon: -122.6176};
