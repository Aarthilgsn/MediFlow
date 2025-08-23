using MediFlowN.Interfaces;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Cors;
using Microsoft.AspNetCore.Mvc;
using System.Security.Claims;

namespace MediFlowN.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    [EnableCors("ReactPolicy")]
    [Authorize] // patient or doctor must be logged in
    public class NotificationController : ControllerBase
    {
        private readonly INotificationService _notifs;

        public NotificationController(INotificationService notifs)
        {
            _notifs = notifs;
        }

        // GET api/notification/mine?unreadOnly=true
        [HttpGet("mine")]
        public async Task<IActionResult> Mine([FromQuery] bool unreadOnly = false)
        {
            var username = User?.Claims?.FirstOrDefault(c =>
               c.Type == ClaimTypes.Name || c.Type == "unique_name" || c.Type == ClaimTypes.NameIdentifier)?.Value;

            if (string.IsNullOrWhiteSpace(username))
                return Unauthorized("Username not present in token.");

            var list = await _notifs.GetForUserAsync(username, unreadOnly);
            return Ok(list);
        }

        // PUT api/notification/{id}/read
        [HttpPut("{id:int}/read")]
        public async Task<IActionResult> MarkRead([FromRoute] int id)
        {
            var username = User?.Claims?.FirstOrDefault(c =>
               c.Type == ClaimTypes.Name || c.Type == "unique_name" || c.Type == ClaimTypes.NameIdentifier)?.Value;

            if (string.IsNullOrWhiteSpace(username))
                return Unauthorized("Username not present in token.");

            await _notifs.MarkReadAsync(id, username);
            return NoContent();
        }
    }
}
