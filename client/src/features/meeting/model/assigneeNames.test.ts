import { describe, expect, it } from 'vitest';
import { assigneeNames } from './assigneeNames';

describe('assigneeNames', () => {
  it('keeps a single name', () => {
    expect(assigneeNames('Давид')).toEqual(['Давид']);
  });

  it('splits names listed with commas or "и"', () => {
    expect(assigneeNames('Ани, Нина')).toEqual(['Ани', 'Нина']);
    expect(assigneeNames('Ани и Нина, Карен')).toEqual(['Ани', 'Нина', 'Карен']);
  });

  it('does not split a name that contains the letters "и"', () => {
    expect(assigneeNames('Ирина')).toEqual(['Ирина']);
  });

  it('drops empty parts and repeats', () => {
    expect(assigneeNames('Ани, , Ани')).toEqual(['Ани']);
  });

  it('splits English names listed with "and"', () => {
    expect(assigneeNames('Ann and David')).toEqual(['Ann', 'David']);
    expect(assigneeNames('Ann, Lilit AND David')).toEqual(['Ann', 'Lilit', 'David']);
  });

  it('does not split names that contain the letters "and"', () => {
    expect(assigneeNames('Andrew, Sandra')).toEqual(['Andrew', 'Sandra']);
    expect(assigneeNames('Fernando')).toEqual(['Fernando']);
  });
});
