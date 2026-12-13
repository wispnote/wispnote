import styled from 'styled-components';

export const NoteGroupsGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(240px, 1fr));
  gap: ${({ theme }) => theme.space.sm}px;
`;

export const RuleTextButton = styled.button`
  -webkit-app-region: no-drag;
  display: flex;
  flex: 1;
  min-width: 0;
  padding: 0;
  border: 0;
  background: none;
  font: inherit;
  color: inherit;
  text-align: left;
  cursor: pointer;

  &:focus-visible {
    border-radius: 4px;
    outline: 2px solid ${({ theme }) => theme.colors.borderOutline};
    outline-offset: 4px;
  }
`;
