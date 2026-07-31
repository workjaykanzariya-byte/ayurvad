function errorHandler(err, req, res, next) {
  console.error('=== API Error ===');
  console.error('Name:', err.name);
  console.error('Code:', err.code);
  console.error('Meta:', JSON.stringify(err.meta));
  console.error('Message:', err.message?.substring(0, 600));
  console.error('=================');

  // Handle Prisma errors cleanly
  if (err.code === 'P2002') {
    // Unique constraint violation
    const field = err.meta?.target || 'field';
    return res.status(409).json({
      success: false,
      message: `A record with this ${Array.isArray(field) ? field.join(', ') : field} already exists. Please use a different value.`,
      errors: []
    });
  }

  if (err.code === 'P2025') {
    return res.status(404).json({
      success: false,
      message: 'The requested record was not found.',
      errors: []
    });
  }

  if (err.code === 'P2003') {
    return res.status(400).json({
      success: false,
      message: 'Invalid reference: a related record does not exist.',
      errors: []
    });
  }

  if (err.code === 'P2011' || err.code === 'P2012') {
    return res.status(400).json({
      success: false,
      message: 'A required field is missing. Please fill in all required details.',
      errors: []
    });
  }

  // Generic Prisma error (don't expose raw details)
  if (err.name === 'PrismaClientKnownRequestError' || err.name === 'PrismaClientValidationError') {
    return res.status(400).json({
      success: false,
      message: 'Database validation failed. Please check all fields and try again.',
      errors: []
    });
  }

  const statusCode = err.statusCode || 500;
  const message = err.message || 'Internal Server Error';
  const errors = err.errors || [];

  res.status(statusCode).json({
    success: false,
    message,
    errors,
  });
}

module.exports = errorHandler;
