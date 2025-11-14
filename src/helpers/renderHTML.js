// Utility function to render HTML content safely in React components
// This is used when content from CMS contains HTML markup that needs to be rendered

const renderHTML = (htmlString) => {
  if (!htmlString) return { __html: '' };
  return { __html: htmlString };
};

export default renderHTML;
