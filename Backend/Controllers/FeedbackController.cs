using MediFlowN.Models.DTOs;
using MediFlowN.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using System.Linq;
using System.Threading.Tasks;
using System.Security.Claims;
using System.IdentityModel.Tokens.Jwt;

namespace MediFlowN.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    [Authorize]  // Only logged-in users can give/view feedback
    public class FeedbackController : ControllerBase
    {
        private readonly FeedbackService _service;

        public FeedbackController(FeedbackService service)
        {
            _service = service;
        }

        [HttpPost]
        public async Task<IActionResult> AddFeedback([FromBody] FeedbackDTO feedbackDto)
        {
            if (!ModelState.IsValid)
                return BadRequest(ModelState);

            // FIX: Extract username from "nameid" claim instead of "Username"
            // Try the common places a username might appear in JWT claims.
            var username =
                User.FindFirstValue(ClaimTypes.Name) ??
                User.FindFirstValue(ClaimTypes.NameIdentifier) ??
                User.Claims.FirstOrDefault(c => c.Type == JwtRegisteredClaimNames.UniqueName)?.Value ??
                User.Claims.FirstOrDefault(c => c.Type == JwtRegisteredClaimNames.NameId)?.Value ??
                User.Claims.FirstOrDefault(c => c.Type == "preferred_username")?.Value ??
                User.Claims.FirstOrDefault(c => c.Type == "name")?.Value;


            if (string.IsNullOrEmpty(username))
                return Unauthorized("Username not found in token");

            var feedback = await _service.AddFeedbackAsync(feedbackDto, username);
            return Ok(feedback);
        }

        [HttpGet]
        public async Task<IActionResult> GetAllFeedbacks()
        {
            var feedbacks = await _service.GetAllFeedbacksAsync();
            return Ok(feedbacks);
        }
    }
}
