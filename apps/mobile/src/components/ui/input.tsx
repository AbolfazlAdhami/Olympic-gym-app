import { Icon } from "@/components/ui/icon";
import { Text } from "@/components/ui/text";
import { useColor } from "@/hooks/useColor";
import { useAppTheme } from "@/styles/useThemedStyles";
import { BORDER_RADIUS, FONT_SIZE, HEIGHT } from "@/theme/globals";
import type { LucideProps } from "lucide-react-native";
import React, { forwardRef, type ReactElement, useImperativeHandle, useRef, useState } from "react";
import { Pressable, StyleSheet, TextInput, View, type StyleProp, type TextInputProps, type TextStyle, type ViewStyle } from "react-native";

export type InputVariant = "filled" | "outline";

export interface InputProps extends TextInputProps {
  label?: string;
  hint?: string;
  error?: string;
  icon?: React.ComponentType<LucideProps>;
  rightComponent?: React.ReactNode | (() => React.ReactNode);
  containerStyle?: StyleProp<ViewStyle>;
  fieldStyle?: StyleProp<ViewStyle>;
  inputStyle?: StyleProp<TextStyle>;
  labelStyle?: StyleProp<TextStyle>;
  errorStyle?: StyleProp<TextStyle>;
  variant?: InputVariant;
  disabled?: boolean;
  type?: "input" | "textarea";
  rows?: number;
}

export const Input = forwardRef<TextInput, InputProps>(function Input({
  label, hint, error, icon, rightComponent, containerStyle, fieldStyle, inputStyle, labelStyle, errorStyle,
  variant = "filled", disabled = false, type = "input", rows = 4, multiline = type === "textarea",
  editable = true, numberOfLines, onFocus, onBlur, style, placeholderTextColor, selectionColor,
  accessibilityLabel, accessibilityHint, accessibilityState, ...props
}, ref) {
  const { colors, spacing, radius, typography } = useAppTheme();
  const inputRef = useRef<TextInput>(null);
  const [focused, setFocused] = useState(false);
  const readOnly = disabled || !editable;
  const supportingText = error || hint;
  useImperativeHandle(ref, () => inputRef.current!, []);

  return (
    <View style={[{ gap: spacing.xxs }, containerStyle]}>
      {label ? <Text style={[styles.label, labelStyle]}>{label}</Text> : null}
      <View style={[
        styles.field,
        {
          minHeight: multiline ? rows * typography.small.lineHeight + 2 * spacing.sm : 48,
          alignItems: multiline ? "flex-start" : "center",
          paddingHorizontal: spacing.sm, gap: spacing.xs, borderRadius: radius.md,
          backgroundColor: variant === "filled" ? colors.surfaceRaised : colors.surface,
          borderColor: error ? colors.danger : focused ? colors.primaryText : variant === "outline" ? colors.border : "transparent",
        },
        readOnly && styles.disabled, fieldStyle,
      ]}>
        {icon ? <Icon name={icon} size={19} color={error ? colors.danger : colors.textMuted} /> : null}
        <TextInput
          {...props}
          ref={inputRef}
          multiline={multiline}
          numberOfLines={numberOfLines ?? (multiline ? rows : undefined)}
          editable={!readOnly}
          placeholderTextColor={placeholderTextColor ?? colors.textSubtle}
          selectionColor={selectionColor ?? colors.primary}
          accessibilityLabel={accessibilityLabel ?? label}
          accessibilityHint={accessibilityHint ?? supportingText}
          accessibilityState={{ ...accessibilityState, disabled: readOnly }}
          onFocus={(event) => { setFocused(true); onFocus?.(event); }}
          onBlur={(event) => { setFocused(false); onBlur?.(event); }}
          style={[
            styles.input, typography.body,
            { color: colors.text, paddingVertical: spacing.xs, textAlignVertical: multiline ? "top" : "center" },
            style, inputStyle,
          ]}
        />
        {typeof rightComponent === "function" ? rightComponent() : rightComponent}
      </View>
      {supportingText ? (
        <Text variant="caption" accessibilityLiveRegion={error ? "polite" : undefined}
          style={[styles.support, { color: error ? colors.danger : colors.textMuted }, error && errorStyle]}>
          {supportingText}
        </Text>
      ) : null}
    </View>
  );
});

const styles = StyleSheet.create({
  field: { direction: "ltr", flexDirection: "row-reverse", borderWidth: 1 },
  input: { flex: 1, minWidth: 0, fontFamily: "Vazirmatn_400Regular", textAlign: "right", writingDirection: "rtl" },
  label: { fontFamily: "Vazirmatn_600SemiBold", textAlign: "right", writingDirection: "rtl" },
  support: { fontFamily: "Vazirmatn_400Regular", textAlign: "right", writingDirection: "rtl" },
  disabled: { opacity: 0.65 },
});

export interface GroupedInputProps {
  children: React.ReactNode;
  containerStyle?: ViewStyle;
  title?: string;
  titleStyle?: TextStyle;
}

export const GroupedInput = ({
  children,
  containerStyle,
  title,
  titleStyle,
}: GroupedInputProps) => {
  const border = useColor('border');
  const background = useColor('card');
  const danger = useColor('red');

  const childrenArray = React.Children.toArray(children);

  const errors = childrenArray
    .filter(
      (child): child is ReactElement<{ error?: string }> =>
        React.isValidElement<{ error?: string }>(child) && typeof child.props.error === "string" && child.props.error.length > 0
    )
    .map((child) => child.props.error);

  const renderGroupedContent = () => (
    <View style={containerStyle}>
      {!!title && (
        <Text
          variant='title'
          style={[{ marginBottom: 8, marginLeft: 8 }, titleStyle]}
        >
          {title}
        </Text>
      )}

      <View
        style={{
          backgroundColor: background,
          borderColor: border,
          borderWidth: 1,
          borderRadius: BORDER_RADIUS,
          overflow: 'hidden',
        }}
      >
        {childrenArray.map((child, index) => (
          <View
            key={index}
            style={{
              minHeight: HEIGHT,
              paddingVertical: 12,
              paddingHorizontal: 16,
              justifyContent: 'center',
              borderBottomWidth: index !== childrenArray.length - 1 ? 1 : 0,
              borderColor: border,
            }}
          >
            {child}
          </View>
        ))}
      </View>

      {errors.length > 0 && (
        <View style={{ marginTop: 6 }}>
          {errors.map((error, i) => (
            <Text
              key={i}
              style={{
                fontSize: 14,
                color: danger,
                marginTop: i === 0 ? 0 : 1,
                marginLeft: 8,
              }}
            >
              {error}
            </Text>
          ))}
        </View>
      )}
    </View>
  );

  return renderGroupedContent();
};

export interface GroupedInputItemProps extends Omit<TextInputProps, 'style'> {
  label?: string;
  error?: string;
  icon?: React.ComponentType<LucideProps>;
  rightComponent?: React.ReactNode | (() => React.ReactNode);
  inputStyle?: TextStyle;
  labelStyle?: TextStyle;
  errorStyle?: TextStyle;
  disabled?: boolean;
  type?: 'input' | 'textarea';
  rows?: number; // Only used when type="textarea"
}

export const GroupedInputItem = forwardRef<TextInput, GroupedInputItemProps>(
  (
    {
      label,
      error,
      icon,
      rightComponent,
      inputStyle,
      labelStyle,
      errorStyle,
      disabled,
      type = 'input',
      rows = 3,
      onFocus,
      onBlur,
      placeholder,
      ...props
    },
    ref
  ) => {
    const text = useColor('text');
    const muted = useColor('textMuted');
    const primary = useColor('primary');
    const danger = useColor('red');

    const isTextarea = type === 'textarea';

    const handleFocus = (e: Parameters<NonNullable<TextInputProps["onFocus"]>>[0]) => {
      onFocus?.(e);
    };

    const handleBlur = (e: Parameters<NonNullable<TextInputProps["onBlur"]>>[0]) => {
      onBlur?.(e);
    };

    const renderRightComponent = () => {
      if (!rightComponent) return null;
      return typeof rightComponent === 'function'
        ? rightComponent()
        : rightComponent;
    };

    const renderItemContent = () => (
      <Pressable
        onPress={() => ref && 'current' in ref && ref.current?.focus()}
        disabled={disabled}
        style={{ opacity: disabled ? 0.6 : 1 }}
      >
        <View
          style={{
            flexDirection: isTextarea ? 'column' : 'row',
            alignItems: isTextarea ? 'stretch' : 'center',
            backgroundColor: 'transparent',
          }}
        >
          {isTextarea ? (
            // Textarea Layout (Column)
            <>
              {/* Header section with icon, label, and right component */}
              {(icon || label || rightComponent) && (
                <View
                  style={{
                    flexDirection: 'row',
                    alignItems: 'center',
                    marginBottom: 8,
                    gap: 8,
                  }}
                >
                  {/* Icon & Label */}
                  <View
                    style={{
                      flex: 1,
                      flexDirection: 'row',
                      alignItems: 'center',
                      gap: 8,
                    }}
                    pointerEvents='none'
                  >
                    {icon && (
                      <Icon
                        name={icon}
                        size={16}
                        color={error ? danger : muted}
                      />
                    )}
                    {label && (
                      <Text
                        variant='caption'
                        numberOfLines={1}
                        ellipsizeMode='tail'
                        style={[
                          {
                            color: error ? danger : muted,
                          },
                          labelStyle,
                        ]}
                        pointerEvents='none'
                      >
                        {label}
                      </Text>
                    )}
                  </View>

                  {/* Right Component */}
                  {renderRightComponent()}
                </View>
              )}

              {/* Textarea Input */}
              <TextInput
                ref={ref}
                multiline
                numberOfLines={rows}
                style={[
                  {
                    fontSize: FONT_SIZE,
                    lineHeight: 20,
                    color: disabled ? muted : error ? danger : text,
                    textAlignVertical: 'top',
                    paddingVertical: 0,
                    minHeight: rows * 20,
                  },
                  inputStyle,
                ]}
                placeholderTextColor={error ? danger + '99' : muted}
                placeholder={placeholder || 'Type your message...'}
                editable={!disabled}
                selectionColor={primary}
                onFocus={handleFocus}
                onBlur={handleBlur}
                accessibilityLabel={label}
                {...props}
              />
            </>
          ) : (
            // Input Layout (Row)
            <View
              style={{
                flex: 1,
                flexDirection: 'row',
                alignItems: 'center',
                gap: 8,
              }}
            >
              {/* Icon & Label */}
              <View
                style={{
                  width: label ? 120 : 'auto',
                  flexDirection: 'row',
                  alignItems: 'center',
                  gap: 8,
                }}
                pointerEvents='none'
              >
                {icon && (
                  <Icon name={icon} size={16} color={error ? danger : muted} />
                )}
                {label && (
                  <Text
                    variant='caption'
                    numberOfLines={1}
                    ellipsizeMode='tail'
                    style={[
                      {
                        color: error ? danger : muted,
                      },
                      labelStyle,
                    ]}
                    pointerEvents='none'
                  >
                    {label}
                  </Text>
                )}
              </View>

              {/* Input */}
              <View style={{ flex: 1 }}>
                <TextInput
                  ref={ref}
                  style={[
                    {
                      flex: 1,
                      fontSize: FONT_SIZE,
                      color: disabled ? muted : error ? danger : text,
                      paddingVertical: 0,
                    },
                    inputStyle,
                  ]}
                  placeholder={placeholder}
                  placeholderTextColor={error ? danger + '99' : muted}
                  editable={!disabled}
                  selectionColor={primary}
                  onFocus={handleFocus}
                  onBlur={handleBlur}
                  accessibilityLabel={label}
                  {...props}
                />
              </View>

              {/* Right Component */}
              {renderRightComponent()}
            </View>
          )}
        </View>
      </Pressable>
    );

    return renderItemContent();
  }
);
GroupedInputItem.displayName = 'GroupedInputItem';
