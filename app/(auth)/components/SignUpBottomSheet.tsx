import auth from '@react-native-firebase/auth';
import React from 'react';
import {
  Animated,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';

interface BottomSheetProps {
  setStatus: (status: boolean) => void;
}

const SignUpBottomSheet = ({ setStatus }: BottomSheetProps) => {
  const slide = React.useRef(new Animated.Value(300)).current;
  const [email, setEmail] = React.useState('');
  const [password, setPassword] = React.useState('');

  const handleRegister = () => {
    if (email == '' || password == '') {
      return alert('Email and password are required');
    }

    auth()
      .createUserWithEmailAndPassword(email, password)
      .then(() => {
        closeModal();
        alert('User created successfully, Now you can login.');
      })
      .catch((e) => {
        alert(e.message);
      });
  };

  const slideUp = () => {
    Animated.timing(slide, {
      toValue: 0,
      duration: 800,
      useNativeDriver: true,
    }).start();
  };

  const slideDown = () => {
    Animated.timing(slide, {
      toValue: 300,
      duration: 800,
      useNativeDriver: true,
    }).start();
  };

  React.useEffect(() => {
    slideUp();
  });

  const closeModal = () => {
    slideDown();

    setTimeout(() => {
      setStatus(false);
    }, 800);
  };

  return (
    <Pressable onPress={closeModal} style={styles.backdrop}>
      <Pressable style={{ width: '100%', height: '40%' }}>
        <Animated.View
          style={[styles.bottomSheet, { transform: [{ translateY: slide }] }]}
        >
          <Text style={{ fontSize: 25, fontWeight: 'bold' }}>SignUp</Text>
          <View style={{ marginTop: 20 }}>
            <TextInput
              placeholder="Enter Email"
              style={styles.input}
              onChangeText={setEmail}
              autoCapitalize="none"
            />

            <TextInput
              placeholder="Enter Password"
              style={styles.input}
              secureTextEntry={true}
              onChangeText={setPassword}
            />

            <TouchableOpacity onPress={handleRegister} style={styles.button}>
              <Text
                style={{ fontSize: 18, fontWeight: 'bold', color: 'white' }}
              >
                Register
              </Text>
            </TouchableOpacity>
          </View>
        </Animated.View>
      </Pressable>
    </Pressable>
  );
};

export default SignUpBottomSheet;

const styles = StyleSheet.create({
  backdrop: {
    position: 'absolute',
    flex: 1,
    top: 0,
    left: 0,
    backgroundColor: 'rgba(0,0,0,0.5)',
    width: '100%',
    height: '100%',
    justifyContent: 'flex-end',
  },
  bottomSheet: {
    width: '100%',
    height: '100%',
    backgroundColor: 'white',
    borderTopRightRadius: 20,
    borderTopLeftRadius: 20,
    paddingHorizontal: 15,
    paddingVertical: 20,
  },
  input: {
    width: '100%',
    height: 40,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#bcbcbc',
    paddingHorizontal: 15,
    marginBottom: 10,
  },
  button: {
    paddingHorizontal: 30,
    paddingVertical: 10,
    borderRadius: 10,
    backgroundColor: '#40A2E3',
    alignItems: 'center',
    marginTop: 15,
  },
});
