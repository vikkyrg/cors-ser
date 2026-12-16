const notFound = (req, res, next) => {
  const error = new Error(`Not Found - ${req.originalUrl}`);
  res.status(404);
  next(error);
};

const errorHandler = (err, req, res, next) => {
  const statusCode = res.statusCode === 200 ? 500 : res.statusCode;

  // Handle invalid Mongoose ObjectId
  if (err.name === "CastError" && err.kind === "ObjectId") {
    return res.status(400).json({
      message: "Invalid product ID format",
    });
  }

  res.status(statusCode).json({
    message: err.message || "Internal Server Error",
  });
};

module.exports = { notFound, errorHandler };
