import React, {
  forwardRef,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import {
  Keyboard,
  Platform,
  StyleSheet,
  Text,
  TouchableOpacity,
  useWindowDimensions,
  View,
} from 'react-native';
import { Dropdown } from 'react-native-element-dropdown';
import { resolveDropdownPlacement } from './resolveDropdownPlacement.js';

/**
 * Wraps `react-native-element-dropdown` with optional clear control, error styling,
 * and `auto` placement (measure + resolveDropdownPlacement), matching the pattern
 * of computing `dropdownPosition` before open.
 */
const SmartDropdown = forwardRef(function SmartDropdown(props, ref) {
  const {
    showClear = false,
    onClear,
    error = false,
    errorMessage,
    containerStyle,
    renderRightIcon,
    value,
    onChange,
    auto = false,
    placementListHeight,
    placementGap = 8,
    safeAreaInsets: safeAreaInsetsProp,
    onFocus,
    onBlur,
    maxHeight = 340,
    dropdownPosition: dropdownPositionProp,
    ...rest
  } = props;

  const safeAreaInsets = useMemo(
    () => ({ top: 0, bottom: 0, ...safeAreaInsetsProp }),
    [safeAreaInsetsProp],
  );

  const listHeightForPlacement = placementListHeight ?? maxHeight;

  const [dropdownPlacement, setDropdownPlacement] = useState('bottom');
  const [keyboardInset, setKeyboardInset] = useState(0);
  const placementMeasureRef = useRef(null);

  const { height: windowHeight } = useWindowDimensions();

  useEffect(() => {
    const showEvent =
      Platform.OS === 'ios' ? 'keyboardWillShow' : 'keyboardDidShow';
    const hideEvent =
      Platform.OS === 'ios' ? 'keyboardWillHide' : 'keyboardDidHide';

    const showSub = Keyboard.addListener(showEvent, (e) => {
      setKeyboardInset(e.endCoordinates.height);
    });
    const hideSub = Keyboard.addListener(hideEvent, () => {
      setKeyboardInset(0);
    });

    return () => {
      showSub.remove();
      hideSub.remove();
    };
  }, []);

  const updatePlacementForOpen = useCallback(() => {
    if (!auto) return;
    placementMeasureRef.current?.measureInWindow((_pageX, pageY, width, height) => {
      if (width <= 0 || height <= 0) return;

      setDropdownPlacement(
        resolveDropdownPlacement({
          pageY,
          fieldHeight: height,
          windowHeight,
          listHeight: listHeightForPlacement,
          keyboardInset,
          safeTopInset: safeAreaInsets.top,
          safeBottomInset: safeAreaInsets.bottom,
          gap: placementGap,
        }),
      );
    });
  }, [
    auto,
    windowHeight,
    listHeightForPlacement,
    keyboardInset,
    safeAreaInsets.top,
    safeAreaInsets.bottom,
    placementGap,
  ]);

  useEffect(() => {
    if (!auto) return;
    updatePlacementForOpen();
  }, [auto, keyboardInset, windowHeight, updatePlacementForOpen]);

  const handleFocus = useCallback(() => {
    updatePlacementForOpen();
    onFocus?.();
  }, [updatePlacementForOpen, onFocus]);

  const mergedContainerStyle = useMemo(
    () => [error ? styles.errorOutline : null, containerStyle],
    [error, containerStyle],
  );

  const hasValue =
    value !== null &&
    value !== undefined &&
    !(typeof value === 'string' && value === '');

  const handleClear = useCallback(() => {
    onClear?.();
  }, [onClear]);

  const wrappedRightIcon = useCallback(
    (visible) => {
      const original = renderRightIcon?.(visible);
      if (!showClear || !hasValue) {
        return original;
      }
      return (
        <View style={styles.rightRow} accessibilityRole="none">
          <TouchableOpacity
            onPress={handleClear}
            hitSlop={10}
            style={styles.clearButton}
            accessibilityRole="button"
            accessibilityLabel="Clear selection"
          >
            <Text style={styles.clearLabel}>Clear</Text>
          </TouchableOpacity>
          {original}
        </View>
      );
    },
    [renderRightIcon, showClear, hasValue, handleClear],
  );

  const resolvedDropdownPosition = auto
    ? dropdownPlacement
    : dropdownPositionProp ?? 'auto';

  return (
    <View style={styles.wrap}>
      <View ref={placementMeasureRef} collapsable={false} style={styles.measure}>
        <Dropdown
          ref={ref}
          {...rest}
          maxHeight={maxHeight}
          value={value}
          onChange={onChange}
          containerStyle={mergedContainerStyle}
          renderRightIcon={showClear ? wrappedRightIcon : renderRightIcon}
          dropdownPosition={resolvedDropdownPosition}
          onFocus={handleFocus}
          onBlur={onBlur}
        />
      </View>
      {error && errorMessage ? (
        <Text style={styles.errorText} accessibilityLiveRegion="polite">
          {errorMessage}
        </Text>
      ) : null}
    </View>
  );
});

const styles = StyleSheet.create({
  wrap: {
    width: '100%',
  },
  measure: {
    width: '100%',
  },
  rightRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  clearButton: {
    marginRight: 6,
  },
  clearLabel: {
    fontSize: 14,
    color: '#2563eb',
  },
  errorOutline: {
    borderWidth: 1,
    borderColor: '#dc2626',
    borderRadius: 8,
  },
  errorText: {
    marginTop: 4,
    fontSize: 12,
    color: '#dc2626',
  },
});

export default SmartDropdown;
