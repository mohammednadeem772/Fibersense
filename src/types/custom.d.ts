declare module 'react-native-vector-icons/Ionicons' {
  import { Icon } from 'react-native-vector-icons/Icon';
  export default Icon;
}

declare module 'react-native-vector-icons' {
  export { default as Ionicons } from 'react-native-vector-icons/Ionicons';
}