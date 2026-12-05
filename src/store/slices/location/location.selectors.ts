import type { LocationSliceState } from './location.types';

interface WithLocationState {
  readonly location: LocationSliceState;
}

export const selectLocationState = (state: WithLocationState) => state.location;
export const selectPatientCoords = (state: WithLocationState) => state.location.coords;
export const selectLocationLabel = (state: WithLocationState) => state.location.label;
export const selectLocationSource = (state: WithLocationState) => state.location.source;
export const selectLocationStatus = (state: WithLocationState) => state.location.status;
export const selectLocationPermission = (state: WithLocationState) =>
  state.location.permissionStatus;
export const selectLocationError = (state: WithLocationState) => state.location.errorMessage;
