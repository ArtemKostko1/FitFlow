import { useEffect, useRef, useState } from 'react';
import type { ComponentRef, ReactNode } from 'react';
import { Keyboard, KeyboardAvoidingView, Platform, ScrollView, StyleSheet } from 'react-native';
import type { StyleProp, ViewStyle } from 'react-native';

type Props = {
  children: ReactNode;
  contentContainerStyle?: StyleProp<ViewStyle>;
  keyboardAware?: boolean;
  scrollToEndOnKeyboard?: boolean;
};

export function AdaptiveContent({
  children,
  contentContainerStyle,
  keyboardAware = false,
  scrollToEndOnKeyboard = true,
}: Props) {
  const scrollRef = useRef<ComponentRef<typeof ScrollView>>(null);
  const [viewportHeight, setViewportHeight] = useState(0);
  const [contentHeight, setContentHeight] = useState(0);
  const [keyboardVisible, setKeyboardVisible] = useState(false);

  useEffect(() => {
    if (!keyboardAware) return;
    const show = Keyboard.addListener('keyboardDidShow', () => {
      setKeyboardVisible(true);
    });
    const hide = Keyboard.addListener('keyboardDidHide', () => {
      setKeyboardVisible(false);
    });
    return () => {
      show.remove();
      hide.remove();
    };
  }, [keyboardAware]);

  useEffect(() => {
    if (keyboardVisible && scrollToEndOnKeyboard) {
      scrollRef.current?.scrollToEnd({ animated: true });
    }
  }, [keyboardVisible, viewportHeight, scrollToEndOnKeyboard]);

  return (
    <KeyboardAvoidingView
      style={styles.screen}
      behavior={keyboardAware && Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScrollView
        ref={scrollRef}
        style={styles.screen}
        contentContainerStyle={contentContainerStyle}
        onLayout={(event) => setViewportHeight(event.nativeEvent.layout.height)}
        onContentSizeChange={(_width, height) => setContentHeight(height)}
        scrollEnabled={
          keyboardVisible || (viewportHeight > 0 && contentHeight > viewportHeight + 1)
        }
        bounces={false}
        alwaysBounceVertical={false}
        overScrollMode="never"
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        {children}
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({ screen: { flex: 1 } });
