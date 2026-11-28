import { act, fireEvent, render, screen } from '@testing-library/react';
import ProfilePhoto from './ProfilePhoto';

let images;
let originalImage;

beforeEach(() => {
  images = [];
  originalImage = window.Image;
  window.Image = class {
    constructor() {
      this.decode = jest.fn(() => Promise.resolve());
      images.push(this);
    }
  };
});

afterEach(() => {
  window.Image = originalImage;
});

test('waits for decoding and switches photos only at the midpoint of a single spin', async () => {
  render(<ProfilePhoto />);
  const photo = screen.getByRole('img', { name: 'Kennedy McCarthy' });
  const initial = photo.style.backgroundImage;
  expect(images).toHaveLength(4);

  fireEvent.mouseEnter(photo);
  expect(photo).toHaveClass('photo-turn-idle');

  let finishDecode;
  images[1].decode.mockImplementation(() => new Promise(resolve => { finishDecode = resolve; }));
  act(() => { images[1].onload(); });
  fireEvent.mouseEnter(photo);
  expect(photo).toHaveClass('photo-turn-idle');

  await act(async () => { finishDecode(); });
  fireEvent.mouseEnter(photo);
  expect(photo).toHaveClass('photo-turn-out');
  expect(photo.style.backgroundImage).toBe(initial);
  fireEvent.mouseEnter(photo);
  fireEvent.animationEnd(photo);
  expect(photo).toHaveClass('photo-turn-in');
  expect(photo.style.backgroundImage).not.toBe(initial);
  fireEvent.mouseEnter(photo);
  expect(photo).toHaveClass('photo-turn-in');
  fireEvent.animationEnd(photo);
  expect(photo).toHaveClass('photo-turn-idle');
});

test('keeps the current photo available when an alternate fails to decode', async () => {
  render(<ProfilePhoto />);
  images[1].decode.mockRejectedValue(new Error('Invalid image'));
  await act(async () => { await images[1].onload(); });
  const photo = screen.getByRole('img');
  fireEvent.mouseEnter(photo);
  expect(photo).toHaveClass('photo-turn-idle');
});
