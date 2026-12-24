import NetInfo, { type NetInfoState } from '@react-native-community/netinfo';

const isReachable = (state: NetInfoState): boolean =>
  state.isConnected !== false && state.isInternetReachable !== false;

export const networkService = {
  isOnline: (): Promise<boolean> =>
    NetInfo.fetch().then(isReachable).catch(() => true),
  subscribe: (listener: (isOnline: boolean) => void): (() => void) =>
    NetInfo.addEventListener((state) => listener(isReachable(state))),
};
