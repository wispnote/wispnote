import styled from 'styled-components';

export const NoteToggle = styled.button`
  -webkit-app-region: no-drag;
  display: flex;
  min-width: 0;
  flex-direction: column;
  gap: ${({ theme }) => theme.space.xs}px;
  margin: 0 -${({ theme }) => theme.space.sm}px;
  padding: ${({ theme }) => theme.space.m}px ${({ theme }) => theme.space.sm}px;
  border: 0;
  background: none;
  font: inherit;
  color: inherit;
  text-align: left;
  cursor: pointer;

  &:hover {
    background: ${({ theme }) => theme.colors.backgroundSecondary};
  }

  &:focus-visible {
    outline: 2px solid ${({ theme }) => theme.colors.borderOutline};
    outline-offset: -2px;
  }
`;
