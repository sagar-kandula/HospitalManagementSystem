using Microsoft.AspNetCore.Mvc;
using Microsoft.Data.SqlClient;
using HospitalManagementSystem.API.Data;

namespace HospitalManagementSystem.API.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class TestController : ControllerBase
    {
        private readonly DbConnection _dbConnection;
        private readonly ILogger<TestController> _logger;

        public TestController(
            DbConnection dbConnection,
            ILogger<TestController> logger)
        {
            _dbConnection = dbConnection;
            _logger = logger;
        }

        [HttpGet]
        public IActionResult TestConnection()
        {
            try
            {
                using SqlConnection connection = _dbConnection.CreateConnection();

                connection.Open();

                return Ok("Database connection successful!");
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Database connectivity check failed.");
                return StatusCode(
                    StatusCodes.Status503ServiceUnavailable,
                    new { message = "Database connection is unavailable." });
            }
        }
    }
}