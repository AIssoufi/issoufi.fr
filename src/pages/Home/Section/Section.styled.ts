import { th } from '@xstyled/system';
import { styled } from 'styled-components';

/* Leaves some room above the section when a link of the menu scrolls to it */
export const Wrapper = styled.section`
  scroll-margin-top: ${th.space('section-scroll-margin')};
`;

/* The number, the title, then a hairline over the rest of the row: a border rather than a fill,
   which forced colors mode would remove */
export const HeadingRow = styled.div`
  display: flex;
  align-items: center;
  gap: ${th.space(14)};
  margin-bottom: ${th.space(32)};
  font-family: ${th.font('mono')};
  font-size: ${th.fontSize(13)};

  &::after {
    content: '';
    flex: 1;
    border-top: ${th.borderWidth('thin')} solid ${th.color('border')};
  }
`;

export const SectionNumber = styled.span`
  color: ${th.color('accent-foreground')};
`;

export const Heading = styled.h2`
  margin: 0;
  font-size: inherit;
  font-weight: ${th.fontWeight('medium')};
  letter-spacing: ${th.letterSpacing('label')};
  text-transform: uppercase;
  color: ${th.color('foreground')};
`;
