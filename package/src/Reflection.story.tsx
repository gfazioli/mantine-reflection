import { Button, Center, Input, Paper, Stack } from '@mantine/core';
import React from 'react';
import { defaultProps, Reflection, ReflectionProps } from './Reflection';

export default {
  title: 'Reflection',
  args: defaultProps,
  argTypes: {
    reflectionDistance: { control: { type: 'range', min: -100, max: 32, step: 1 } },
    reflectionOpacity: { control: { type: 'range', min: 0, max: 1, step: 0.1 } },
    reflectionStart: { control: { type: 'range', min: 0, max: 100, step: 1 } },
    reflectionEnd: { control: { type: 'range', min: 0, max: 100, step: 1 } },
    reflectionStretch: { control: { type: 'range', min: 0, max: 2, step: 0.1 } },
    reflectionBlur: { control: { type: 'range', min: 0, max: 20, step: 1 } },

    shadow: { control: { type: 'boolean' } },
    shadowOffset: { control: { type: 'range', min: -20, max: 20, step: 1 } },
    shadowOpacity: { control: { type: 'range', min: 0, max: 1, step: 0.1 } },
    shadowBlur: { control: { type: 'range', min: 0, max: 20, step: 1 } },
    shadowColor: { control: { type: 'color' } },

    shadowScaleX: { control: { type: 'range', min: 0, max: 10, step: 0.1 } },
    shadowScaleY: { control: { type: 'range', min: 0, max: 10, step: 0.1 } },
    shadowSize: { control: { type: 'range', min: 0, max: 100, step: 1 } },
  },
};

export function Usage(props: ReflectionProps) {
  return (
    <Center mt="10%">
      <Reflection {...props}>
        <img
          width={150}
          style={{ display: 'block' }}
          alt="test"
          src="https://raw.githubusercontent.com/mantinedev/mantine/master/.demo/images/bg-1.png"
        />
      </Reflection>
    </Center>
  );
}

export function Image(props: ReflectionProps) {
  return (
    <Center mt="10%">
      <Reflection {...props}>
        <img
          width={150}
          style={{ display: 'block', borderRadius: '50%' }}
          alt="test"
          src="https://raw.githubusercontent.com/mantinedev/mantine/master/.demo/images/bg-1.png"
        />
      </Reflection>
    </Center>
  );
}

export function SimpleComponent(props: ReflectionProps) {
  return (
    <Center mt="10%">
      <Reflection {...props}>
        <Button>Cancel</Button>
      </Reflection>
    </Center>
  );
}

export function ComplexComponent(props: ReflectionProps) {
  return (
    <Center mt="10%">
      <Reflection {...props}>
        <Paper withBorder w={300} p={16}>
          <Stack>
            <img
              style={{
                borderRadius: '8px',
              }}
              alt="test"
              src="https://raw.githubusercontent.com/mantinedev/mantine/master/.demo/images/bg-1.png"
            />
            <Input placeholder="Your name" />
            <Button>Cancel</Button>
          </Stack>
        </Paper>
      </Reflection>
    </Center>
  );
}

/** At 360px of window: `document.documentElement.scrollWidth` stays 360. */
export function NarrowPage(props: ReflectionProps) {
  return (
    <Center>
      <Reflection {...props} ripple rippleStrength={40}>
        <Paper bg="teal" w={330} h={160} />
      </Reflection>
    </Center>
  );
}

export function OnABackground(props: ReflectionProps) {
  return (
    <Center bg="gray.4" p={40} pb={200}>
      <Reflection {...props}>
        <Paper bg="teal" w={200} h={120} />
      </Reflection>
    </Center>
  );
}
